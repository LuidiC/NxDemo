const fs = require('node:fs');
const assert = require('node:assert/strict');
const { docker } = require('../deploy/docker.cjs');
assert.equal(process.env.GITHUB_REPOSITORY, 'LuidiC/NxDemo');
assert.equal(process.env.GITHUB_EVENT_NAME, 'push');
assert.equal(process.env.GITHUB_REF, 'refs/heads/main');
const report = JSON.parse(fs.readFileSync('reports/release/release.json'));
assert.equal(report.status, 'success');
assert.equal(report.artifact.checkoutSha, process.env.GITHUB_SHA);
assert.equal(report.artifact.runId, process.env.GITHUB_RUN_ID);
assert.equal(report.artifact.runAttempt, process.env.GITHUB_RUN_ATTEMPT);
assert.ok(process.env.GHCR_TOKEN && process.env.GITHUB_ACTOR);
const tag = `ghcr.io/luidic/nxdemo:sha-${process.env.GITHUB_SHA}-run-${process.env.GITHUB_RUN_ID}-attempt-${process.env.GITHUB_RUN_ATTEMPT}`;
let publication = { tag, status: 'failure' };
try {
  docker(
    [
      'login',
      'ghcr.io',
      '--username',
      process.env.GITHUB_ACTOR,
      '--password-stdin',
    ],
    { input: process.env.GHCR_TOKEN },
  );
  docker(['tag', report.image.tag, tag]);
  const output = docker(['push', tag]);
  const digest = output.match(/digest: (sha256:[a-f0-9]{64})/);
  assert.ok(digest, 'Registry digest missing');
  const reference = tag.split(':')[0] + '@' + digest[1];
  docker(['manifest', 'inspect', reference]);
  publication = {
    tag,
    reference,
    digest: digest[1],
    status: 'success',
    imageId: report.image.id,
    at: new Date().toISOString(),
  };
} finally {
  fs.writeFileSync(
    'reports/release/publication.json',
    JSON.stringify(publication, null, 2),
  );
  docker(['logout', 'ghcr.io']);
}
console.log(JSON.stringify(publication));
