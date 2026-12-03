const { createRequire } = require('node:module');
const path = require('node:path');
const fs = require('node:fs');
if (!process.env.API_ARTIFACT_DIR) throw new Error('API_ARTIFACT_DIR required');
const dir = fs.realpathSync(process.env.API_ARTIFACT_DIR);
const requireArtifact = createRequire(path.join(dir, 'main.cjs'));
for (const name of [
  '@nestjs/core',
  '@nestjs/common',
  '@nestjs/platform-express',
  'reflect-metadata',
  'rxjs',
]) {
  const resolved = fs.realpathSync(requireArtifact.resolve(name));
  if (!resolved.startsWith(dir + path.sep + 'node_modules' + path.sep))
    throw new Error('Dependency escaped artifact: ' + name);
  console.log(name + ': resolved inside isolated artifact');
}
