const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const {
  docker,
  inspect,
  optionalContainer,
  owned,
  removeOwned,
  ready,
  PROJECT,
} = require('./docker.cjs');
const args = process.argv.slice(2);
const command = args.shift() || 'status';
function option(name, fallback) {
  const index = args.indexOf('--' + name);
  return index < 0 ? fallback : args[index + 1];
}
const name = option('name', 'nxdemo-tp1');
if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,60}$/.test(name))
  throw new Error('Invalid container name');
const stateFile = path.resolve(option('state', 'deploy/deployment-state.json'));
function record(container, readiness, previous) {
  const state = {
    at: new Date().toISOString(),
    name,
    containerId: container.Id,
    imageId: container.Image,
    labels: container.Config.Labels,
    readiness,
    previous,
  };
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));
  console.log(JSON.stringify(state, null, 2));
  return state;
}
async function freePort(port) {
  await new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => server.close(resolve));
  });
}
async function main() {
  docker(['info', '--format', '{{.OSType}}']);
  const current = optionalContainer(name);
  if (current) owned(current);
  const state = fs.existsSync(stateFile)
    ? JSON.parse(fs.readFileSync(stateFile))
    : null;
  if (command === 'status') {
    if (!current) throw new Error('Project is not deployed');
    console.log(JSON.stringify(current, null, 2));
    return;
  }
  if (command === 'restart') {
    if (!current) throw new Error('Project is not deployed');
    docker(['restart', current.Id]);
    record(
      inspect(current.Id),
      await ready(current.Id),
      state?.containerId === current.Id ? state.previous : null,
    );
    return;
  }
  let imageRef = option('image');
  if (command === 'rollback') {
    if (
      !current ||
      state?.containerId !== current.Id ||
      !state.previous?.imageId
    )
      throw new Error('No matching recorded previous deployment');
    imageRef = state.previous.imageId;
  } else if (command !== 'deploy')
    throw new Error('Use deploy, rollback, restart or status');
  if (
    !/^(sha256:[a-f0-9]{64}|[a-z0-9./:_-]+@sha256:[a-f0-9]{64})$/.test(
      imageRef || '',
    )
  )
    throw new Error(
      'Use a full local image ID or registry reference pinned by digest',
    );
  if (!imageRef.startsWith('sha256:')) docker(['pull', imageRef]);
  const image = inspect(imageRef, 'image');
  if (
    image.Config.Labels?.[PROJECT] !== 'true' ||
    !image.Config.Labels?.[PROJECT + '.artifact'] ||
    image.Config.Labels?.['org.opencontainers.image.source'] !==
      'https://github.com/LuidiC/NxDemo' ||
    image.Config.User !== 'node'
  )
    throw new Error('Image lacks NxDemo provenance labels');
  const port = Number(
    option(
      'port',
      current?.HostConfig.PortBindings['3000/tcp']?.[0]?.HostPort || '3000',
    ),
  );
  if (!Number.isInteger(port) || port < 1024 || port > 65535)
    throw new Error('Port must be an integer from 1024 to 65535');
  const oldMapping = current?.HostConfig.PortBindings['3000/tcp']?.[0];
  if (
    !current ||
    oldMapping?.HostPort !== String(port) ||
    oldMapping?.HostIp !== '127.0.0.1'
  )
    await freePort(port);
  // Validate the candidate before stopping the current project container.
  let candidate;
  try {
    candidate = docker([
      'run',
      '-d',
      '--label',
      PROJECT + '=true',
      '-p',
      '127.0.0.1::3000',
      image.Id,
    ]);
    await ready(candidate);
  } finally {
    if (candidate) removeOwned(candidate);
  }
  const backup = name + '-previous-' + Date.now();
  let next;
  let oldStopped = false;
  let oldRenamed = false;
  try {
    if (current) {
      docker(['stop', current.Id]);
      oldStopped = true;
      docker(['rename', current.Id, backup]);
      oldRenamed = true;
    }
    await freePort(port);
    next = docker([
      'run',
      '-d',
      '--name',
      name,
      '--label',
      PROJECT + '=true',
      '--restart',
      'unless-stopped',
      '--read-only',
      '--cap-drop',
      'ALL',
      '--security-opt',
      'no-new-privileges',
      '--tmpfs',
      '/tmp',
      '-p',
      `127.0.0.1:${port}:3000`,
      image.Id,
    ]);
    const readiness = await ready(next);
    record(
      inspect(next),
      readiness,
      current
        ? { containerId: current.Id, imageId: current.Image, backup }
        : null,
    );
  } catch (error) {
    if (next) removeOwned(next);
    if (current && oldStopped) {
      if (oldRenamed) docker(['rename', current.Id, name]);
      docker(['start', current.Id]);
      await ready(current.Id);
    }
    throw error;
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
