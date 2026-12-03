const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const {
  docker,
  inspect,
  ready,
  removeOwned,
  PROJECT,
} = require('../deploy/docker.cjs');
const { smoke } = require('../deploy/smoke.cjs');
const scanner =
  'aquasec/trivy:0.77.0@sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36';
const out = path.resolve(process.env.RELEASE_REPORT_DIR || 'reports/release');
const app = path.resolve(process.env.API_ARTIFACT_DIR || 'artifact/app');
fs.mkdirSync(out, { recursive: true });
const report = {
  startedAt: new Date().toISOString(),
  status: 'running',
  commands: [],
  publication: 'not-requested',
  cleanup: [],
  scanner,
};
function hash(file) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(file))
    .digest('hex');
}
function run(command, args, name) {
  const started = Date.now();
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    maxBuffer: 30 * 1024 * 1024,
  });
  fs.writeFileSync(
    path.join(out, name + '.log'),
    (result.stdout || '') + (result.stderr || ''),
  );
  report.commands.push({
    command: [command, ...args],
    exitCode: result.status,
    durationMs: Date.now() - started,
  });
  if (result.error || result.status !== 0)
    throw new Error(
      name + ' failed: ' + (result.error?.message || result.stderr),
    );
  return result.stdout;
}
const containers = [];
async function main() {
  run(
    process.execPath,
    ['tools/artifact.cjs', 'verify', app],
    'artifact-integrity',
  );
  function rejectModules(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      assert.notEqual(
        entry.name,
        'node_modules',
        'Runtime dependencies must be installed inside Docker',
      );
      if (entry.isDirectory()) rejectModules(path.join(dir, entry.name));
    }
  }
  rejectModules(app);
  const metadata = JSON.parse(
    fs.readFileSync(path.join(app, 'build-metadata.json')),
  );
  report.artifact = {
    ...metadata,
    manifestSha256: hash(path.join(app, 'integrity.json')),
  };
  const context = path.join(out, 'context');
  assert.ok(!fs.existsSync(context), 'Use a fresh RELEASE_REPORT_DIR');
  fs.mkdirSync(context);
  fs.cpSync(app, path.join(context, 'app'), { recursive: true });
  for (const [source, destination] of [
    ['apps/api/Dockerfile', 'Dockerfile'],
    ['tools/artifact.cjs', 'verify.cjs'],
    ['deploy/health.cjs', 'health.cjs'],
  ])
    fs.copyFileSync(source, path.join(context, destination));
  fs.writeFileSync(
    path.join(context, '.dockerignore'),
    '**/node_modules\n**/.env*\n**/.git\n*.log\n',
  );
  report.contextEntries = fs.readdirSync(context);
  const tag = `nxdemo:sha-${metadata.checkoutSha}-run-${metadata.runId}-attempt-${metadata.runAttempt}`;
  const values = {
    REVISION: metadata.checkoutSha,
    VERSION:
      process.env.GITHUB_REPOSITORY === 'LuidiC/NxDemo' &&
      process.env.GITHUB_EVENT_NAME === 'push' &&
      process.env.GITHUB_REF === 'refs/heads/main'
        ? '1.0.0'
        : '1.0.0-candidate',
    CREATED: metadata.builtAt,
    RUN_ID: metadata.runId,
    RUN_ATTEMPT: metadata.runAttempt,
    ARTIFACT_HASH: report.artifact.manifestSha256,
  };
  run(
    'docker',
    [
      'build',
      '--pull',
      '--tag',
      tag,
      ...Object.entries(values).flatMap(([key, value]) => [
        '--build-arg',
        key + '=' + value,
      ]),
      context,
    ],
    'docker-build',
  );
  const image = inspect(tag, 'image');
  report.image = {
    id: image.Id,
    tag,
    size: image.Size,
    labels: image.Config.Labels,
    user: image.Config.User,
    base: 'node:24.23.0-alpine3.24@sha256:da569d43a16b0fb87cfd57abdbf55e8bf7175a19683ebca4328bbddb68061a4c',
  };
  assert.equal(image.Config.User, 'node');
  assert.equal(
    image.Config.Labels['org.opencontainers.image.revision'],
    metadata.checkoutSha,
  );
  assert.equal(
    image.Config.Labels[PROJECT + '.artifact'],
    report.artifact.manifestSha256,
  );
  assert.equal(image.Config.Labels[PROJECT + '.run'], metadata.runId);
  assert.equal(image.Config.Labels[PROJECT + '.attempt'], metadata.runAttempt);
  assert.equal(image.Config.Labels[PROJECT + '.node'], '24.23.0');
  const archive = path.join(out, 'image.tar');
  run('docker', ['save', '--output', archive, tag], 'image-export');
  report.archive = {
    file: 'image.tar',
    sha256: hash(archive),
    bytes: fs.statSync(archive).size,
  };
  fs.writeFileSync(
    path.join(out, 'SHA256SUMS'),
    report.archive.sha256 + '  image.tar\n',
  );
  run(
    'docker',
    [
      'run',
      '--rm',
      '--mount',
      'type=bind,src=' + out + ',dst=/scan',
      scanner,
      'image',
      '--input',
      '/scan/image.tar',
      '--cache-dir',
      '/scan/cache',
      '--scanners',
      'vuln,secret',
      '--ignorefile',
      '/dev/null',
      '--format',
      'json',
      '--output',
      '/scan/trivy.json',
    ],
    'trivy-scan',
  );
  const scan = JSON.parse(fs.readFileSync(path.join(out, 'trivy.json')));
  assert.ok(
    Array.isArray(scan.Results) && scan.Results.length > 0,
    'Empty scanner results',
  );
  assert.equal(scan.ArtifactType, 'container_image');
  const archiveManifest = JSON.parse(
    run('tar', ['-xOf', archive, 'manifest.json'], 'archive-manifest'),
  );
  assert.equal(archiveManifest.length, 1);
  const configFile = archiveManifest[0].Config;
  assert.ok(
    /^(blobs\/sha256\/)?[a-f0-9]{64}(\.json)?$/.test(configFile),
    'Unexpected config path',
  );
  const configText = run(
    'tar',
    ['-xOf', archive, configFile],
    'archive-config',
  );
  report.image.configDigest =
    'sha256:' + crypto.createHash('sha256').update(configText).digest('hex');
  assert.equal(scan.Metadata.ImageID, report.image.configDigest);
  report.security = { counts: {}, findings: [], secrets: [] };
  for (const result of scan.Results || []) {
    for (const v of result.Vulnerabilities || []) {
      report.security.counts[v.Severity] =
        (report.security.counts[v.Severity] || 0) + 1;
      report.security.findings.push({
        target: result.Target,
        class: result.Class,
        type: result.Type,
        id: v.VulnerabilityID,
        package: v.PkgName,
        installed: v.InstalledVersion,
        fixed: v.FixedVersion || null,
        severity: v.Severity,
      });
    }
    report.security.secrets.push(...(result.Secrets || []));
  }
  const blockers = report.security.findings.filter((v) =>
    ['HIGH', 'CRITICAL'].includes(v.severity),
  );
  report.security.blockers = blockers.length;
  assert.equal(report.security.secrets.length, 0, 'Secrets detected in image');
  assert.equal(
    blockers.length,
    0,
    'High/critical vulnerabilities block release; inspect trivy.json',
  );
  const ownership = [
    '--label',
    PROJECT + '.purpose=ci',
    '--label',
    PROJECT + '.run=' + metadata.runId,
    '--label',
    PROJECT + '.attempt=' + metadata.runAttempt,
  ];
  const prefix = 'nxdemo-ci-' + crypto.randomBytes(6).toString('hex');
  const id = docker([
    'run',
    '-d',
    '--name',
    prefix,
    '--label',
    PROJECT + '=true',
    ...ownership,
    '--read-only',
    '--cap-drop',
    'ALL',
    '--security-opt',
    'no-new-privileges',
    '--tmpfs',
    '/tmp',
    '-p',
    '127.0.0.1::3000',
    image.Id,
  ]);
  containers.push(id);
  report.container = { id, name: prefix };
  report.readiness = await ready(id);
  assert.notEqual(docker(['exec', id, 'id', '-u']), '0');
  assert.equal(docker(['exec', id, 'node', '--version']), 'v24.23.0');
  const inImage = docker([
    'exec',
    id,
    'node',
    '-e',
    "const f=require('fs'),c=require('crypto');const m=JSON.parse(f.readFileSync('integrity.json'));for(const [p,h] of Object.entries(m)){if(c.createHash('sha256').update(f.readFileSync(p)).digest('hex')!==h)throw Error(p)}console.log(c.createHash('sha256').update(f.readFileSync('integrity.json')).digest('hex'))",
  ]);
  assert.equal(inImage, report.artifact.manifestSha256);
  report.imageContentMatchesArtifact = true;
  report.runtimePackages = docker(['exec', id, 'apk', 'info', '-v']).split(
    '\n',
  );
  report.smoke = await smoke(report.readiness.url);
  const negativeId = docker([
    'run',
    '-d',
    '--name',
    prefix + '-negative',
    '--label',
    PROJECT + '=true',
    ...ownership,
    '--health-cmd',
    'node -e "process.exit(1)"',
    '--health-interval',
    '1s',
    '--health-start-period',
    '0s',
    '--health-retries',
    '1',
    '-p',
    '127.0.0.1::3000',
    image.Id,
  ]);
  containers.push(negativeId);
  try {
    await ready(negativeId, 15000);
    throw new Error('Negative gate unexpectedly approved');
  } catch (error) {
    if (!/Container unhealthy or exited/.test(error.message)) throw error;
    report.negative = {
      blocked: true,
      reason: error.message,
      state: inspect(negativeId).State,
    };
  }
  report.status = 'success';
}
main()
  .catch((error) => {
    report.status = 'failure';
    report.error = error.stack;
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    for (const id of containers) {
      try {
        fs.writeFileSync(
          path.join(out, id.slice(0, 12) + '-container.json'),
          JSON.stringify(inspect(id), null, 2),
        );
        removeOwned(id);
        report.cleanup.push({ id, removed: true });
      } catch (error) {
        report.cleanup.push({ id, removed: false, error: error.message });
        report.status = 'failure';
        process.exitCode = 1;
      }
    }
    report.finishedAt = new Date().toISOString();
    report.durationMs =
      Date.parse(report.finishedAt) - Date.parse(report.startedAt);
    fs.writeFileSync(
      path.join(out, 'release.json'),
      JSON.stringify(report, null, 2),
    );
    const summary = `## Release candidate: ${report.status}\n\nImage: ${report.image?.id}\n\nSmoke: ${report.smoke?.passed ?? 'not completed'}; cleanup: ${JSON.stringify(report.cleanup)}\n`;
    if (process.env.GITHUB_STEP_SUMMARY)
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
    console.log(summary);
  });
