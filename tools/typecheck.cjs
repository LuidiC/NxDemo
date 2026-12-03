const { spawnSync } = require('node:child_process');
for (const config of [
  'apps/api/tsconfig.app.json',
  'apps/api/tsconfig.spec.json',
  'apps/api-e2e/tsconfig.spec.json',
  'packages/types/tsconfig.lib.json',
]) {
  const result = spawnSync(
    process.execPath,
    ['node_modules/typescript/bin/tsc', '-p', config, '--noEmit'],
    { stdio: 'inherit' },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
