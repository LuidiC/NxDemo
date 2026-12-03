const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const category = process.argv[2] || 'all';
fs.mkdirSync('reports', { recursive: true });
const targets = {
  unit: 'api:test-unit',
  integration: 'api:test-integration',
  acceptance: 'api-e2e:e2e',
  artifact: 'api-e2e:acceptance-artifact',
};
if (category === 'artifact') {
  if (!process.env.API_ARTIFACT_DIR)
    throw new Error('API_ARTIFACT_DIR is required');
  const verified = spawnSync(
    process.execPath,
    ['tools/artifact.cjs', 'verify', process.env.API_ARTIFACT_DIR],
    { stdio: 'inherit' },
  );
  if (verified.status !== 0) process.exit(verified.status || 1);
}
const selected =
  category === 'all'
    ? ['unit', 'integration', 'acceptance']
    : [category === 'coverage' ? 'unit' : category];
for (const name of selected) {
  const args = [
    path.join(
      path.dirname(require.resolve('nx/package.json')),
      require('nx/package.json').bin.nx,
    ),
    'run',
    targets[name],
    '--skip-nx-cache',
    '--runInBand',
    '--json',
    '--outputFile=' +
      path.resolve(
        'reports',
        (name === 'artifact' ? 'acceptance' : name) + '.json',
      ),
    ...process.argv.slice(3),
  ];
  if (category === 'coverage') args.push('--coverage');
  const r = spawnSync(process.execPath, args, {
    stdio: 'inherit',
    env: {
      ...process.env,
      NX_NO_CLOUD: 'true',
      NX_DAEMON: 'false',
      NX_TUI: 'false',
      NX_SOCKET_DIR: path.join(os.tmpdir(), 'nx-tp3-' + process.pid),
    },
  });
  if (r.error) throw r.error;
  if (r.status !== 0) process.exit(r.status || 1);
}
