import { fork, ChildProcess } from 'node:child_process';
import { dirname, resolve } from 'node:path';
export async function startApi() {
  const entry = process.env.API_ARTIFACT_DIR
    ? resolve(process.env.API_ARTIFACT_DIR, 'main.cjs')
    : resolve('dist/apps/api/main.cjs');
  const child: ChildProcess = fork(entry, [], {
    cwd: dirname(entry),
    env: { ...process.env, PORT: '0', NODE_PATH: '' },
    silent: true,
  });
  let logs = '';
  child.stdout?.on('data', (c) => {
    logs = (logs + c).slice(-20000);
  });
  child.stderr?.on('data', (c) => {
    logs = (logs + c).slice(-20000);
  });
  const stop = async () => {
    if (child.exitCode !== null || child.signalCode !== null) return;
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        child.kill('SIGKILL');
        reject(new Error('API shutdown timeout: ' + logs));
      }, 5000);
      child.once('exit', () => {
        clearTimeout(timer);
        resolve();
      });
      child.kill();
    });
  };
  try {
    const url = await new Promise<string>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error('API startup timeout: ' + logs)),
        10000,
      );
      const fail = (error: Error) => {
        clearTimeout(timer);
        reject(error);
      };
      child.once('error', fail);
      child.once('exit', () =>
        fail(new Error('API exited before readiness: ' + logs)),
      );
      child.on('message', (message: unknown) => {
        const value = message as { type?: string; url?: string };
        if (value.type === 'ready' && typeof value.url === 'string') {
          clearTimeout(timer);
          resolve(
            value.url
              .replace('localhost', '127.0.0.1')
              .replace('[::]', '127.0.0.1'),
          );
        }
      });
    });
    const request = async (method: string, path: string, body?: unknown) => {
      const response = await fetch(url + path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(3000),
      });
      const text = await response.text();
      return { status: response.status, data: text ? JSON.parse(text) : null };
    };
    const health = await request('GET', '/api/health');
    if (health.status !== 200 || health.data.status !== 'ok')
      throw new Error('Health failed: ' + logs);
    return { request, stop, url };
  } catch (error) {
    await stop();
    throw error;
  }
}
