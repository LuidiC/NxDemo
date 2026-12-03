const { spawnSync } = require('node:child_process');
const { health } = require('./health.cjs');
const PROJECT = 'io.github.luidic.nxdemo';
function docker(args, options = {}) {
  const result = spawnSync('docker', args, {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
    ...options,
  });
  if (result.error || result.status !== 0)
    throw new Error(
      'docker ' +
        args[0] +
        ': ' +
        (result.error?.message || result.stderr || result.stdout),
    );
  return result.stdout.trim();
}
function inspect(name, type = 'container') {
  return JSON.parse(docker([type, 'inspect', name]))[0];
}
function optionalContainer(name) {
  const names = docker(['ps', '-a', '--format', '{{.Names}}']).split('\n');
  return names.includes(name) ? inspect(name) : null;
}
function owned(container) {
  if (container.Config.Labels?.[PROJECT] !== 'true')
    throw new Error('Container does not belong to NxDemo');
}
function removeOwned(id) {
  const container = inspect(id);
  owned(container);
  docker(['rm', '-f', container.Id]);
}
function url(container) {
  const mapping = container.NetworkSettings.Ports['3000/tcp']?.[0];
  if (!mapping || mapping.HostIp !== '127.0.0.1')
    throw new Error('Expected loopback port mapping');
  return 'http://127.0.0.1:' + mapping.HostPort;
}
async function ready(id, timeoutMs = 60000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const container = inspect(id);
    owned(container);
    if (
      !container.State.Running ||
      container.State.Health?.Status === 'unhealthy'
    )
      throw new Error('Container unhealthy or exited: ' + id);
    if (container.State.Health?.Status === 'healthy') {
      const endpoint = url(container);
      return {
        url: endpoint,
        health: await health(endpoint),
        durationMs: Date.now() - started,
      };
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('Container readiness timeout: ' + id);
}
module.exports = {
  docker,
  inspect,
  optionalContainer,
  owned,
  removeOwned,
  ready,
  url,
  PROJECT,
};
