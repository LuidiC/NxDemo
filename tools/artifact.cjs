const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const [mode, argument] = process.argv.slice(2);
const dir = path.resolve(
  argument || process.env.API_ARTIFACT_DIR || 'artifact/app',
);
function files(root, prefix = '') {
  return fs
    .readdirSync(root, { withFileTypes: true })
    .flatMap((entry) => {
      if (entry.name === 'node_modules' || entry.name === 'integrity.json')
        return [];
      if (entry.isSymbolicLink())
        throw new Error('Symlink not permitted in artifact');
      const relative = prefix + entry.name;
      return entry.isDirectory()
        ? files(path.join(root, entry.name), relative + '/')
        : [relative];
    })
    .sort();
}
function hash(file) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(file))
    .digest('hex');
}
if (mode === 'pack') {
  if (fs.existsSync(dir)) throw new Error('Use a fresh artifact directory');
  fs.mkdirSync(dir, { recursive: true });
  fs.cpSync('dist/apps/api', dir, {
    recursive: true,
    filter: (file) => !file.split(path.sep).includes('node_modules'),
  });
  const metadata = {
    checkoutSha: execFileSync('git', ['rev-parse', 'HEAD'], {
      encoding: 'utf8',
    }).trim(),
    headSha: process.env.PR_HEAD_SHA || null,
    runId: process.env.GITHUB_RUN_ID || 'local',
    runAttempt: process.env.GITHUB_RUN_ATTEMPT || '1',
    node: process.version,
    npm: process.env.npm_config_user_agent || null,
    builtAt: new Date().toISOString(),
  };
  fs.writeFileSync(
    path.join(dir, 'build-metadata.json'),
    JSON.stringify(metadata, null, 2),
  );
  const hashes = Object.fromEntries(
    files(dir).map((file) => [file, hash(path.join(dir, file))]),
  );
  fs.writeFileSync(
    path.join(dir, 'integrity.json'),
    JSON.stringify(hashes, null, 2),
  );
} else if (mode !== 'verify') throw new Error('Expected pack or verify');
for (const required of [
  'main.cjs',
  'package.json',
  'package-lock.json',
  'build-metadata.json',
  'integrity.json',
]) {
  if (!fs.existsSync(path.join(dir, required)))
    throw new Error('Missing artifact file: ' + required);
}
const hashes = JSON.parse(fs.readFileSync(path.join(dir, 'integrity.json')));
if (JSON.stringify(Object.keys(hashes).sort()) !== JSON.stringify(files(dir)))
  throw new Error('Artifact file list differs');
for (const [file, expected] of Object.entries(hashes)) {
  if (path.isAbsolute(file) || file.split('/').includes('..'))
    throw new Error('Invalid manifest path');
  if (hash(path.join(dir, file)) !== expected)
    throw new Error('Integrity mismatch: ' + file);
}
const metadata = JSON.parse(
  fs.readFileSync(path.join(dir, 'build-metadata.json')),
);
if (process.env.GITHUB_SHA && metadata.checkoutSha !== process.env.GITHUB_SHA)
  throw new Error('Checkout SHA mismatch');
if (process.env.GITHUB_RUN_ID && metadata.runId !== process.env.GITHUB_RUN_ID)
  throw new Error('Run ID mismatch');
if (
  process.env.GITHUB_RUN_ATTEMPT &&
  metadata.runAttempt !== process.env.GITHUB_RUN_ATTEMPT
)
  throw new Error('Run attempt mismatch');
console.log(
  JSON.stringify({
    verified: true,
    files: Object.keys(hashes).length,
    metadata,
  }),
);
