const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { docker, inspect } = require('./docker.cjs');
const dir = path.resolve(process.argv[2] || 'reports/release');
const report = JSON.parse(fs.readFileSync(path.join(dir, 'release.json')));
assert.equal(report.status, 'success');
assert.equal(report.archive.file, 'image.tar');
assert.equal(
  crypto
    .createHash('sha256')
    .update(fs.readFileSync(path.join(dir, 'image.tar')))
    .digest('hex'),
  report.archive.sha256,
);
docker(['load', '--input', path.join(dir, 'image.tar')]);
const archive = path.join(dir, 'image.tar');
const manifest = JSON.parse(
  execFileSync('tar', ['-xOf', archive, 'manifest.json'], { encoding: 'utf8' }),
);
assert.equal(manifest.length, 1);
assert.ok(/^(blobs\/sha256\/)?[a-f0-9]{64}(\.json)?$/.test(manifest[0].Config));
const config = execFileSync('tar', ['-xOf', archive, manifest[0].Config]);
assert.equal(
  'sha256:' + crypto.createHash('sha256').update(config).digest('hex'),
  report.image.configDigest,
);
assert.ok(manifest[0].RepoTags?.includes(report.image.tag));
const image = inspect(report.image.tag, 'image');
assert.deepEqual(image.Config.Labels, report.image.labels);
assert.deepEqual(image.RootFS.Layers, JSON.parse(config).rootfs.diff_ids);
console.log(
  JSON.stringify({
    sourceImageId: report.image.id,
    imageId: image.Id,
    configDigest: report.image.configDigest,
    archiveVerified: true,
    checkoutSha: report.artifact.checkoutSha,
  }),
);
