const assert = require('node:assert/strict');
const { health } = require('./health.cjs');
async function smoke(url) {
  const started = Date.now();
  const results = [];
  async function request(name, method, route, status, body, validate) {
    const response = await fetch(url + route, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(3000),
    });
    assert.equal(response.status, status, name);
    const text = await response.text();
    const value = text ? JSON.parse(text) : null;
    validate(value);
    results.push({ name, status, passed: true });
    return value;
  }
  await request('principal', 'GET', '/api', 200, undefined, (v) =>
    assert.equal(v.message, 'Hello API'),
  );
  await health(url);
  results.push({ name: 'health', status: 200, passed: true });
  await request('list', 'GET', '/api/todos', 200, undefined, (v) => {
    assert.ok(Array.isArray(v.data));
    assert.equal(v.total, v.data.length);
  });
  let id;
  try {
    const title = 'Docker smoke ' + Date.now();
    const task = await request(
      'create',
      'POST',
      '/api/todos',
      201,
      { title },
      (v) => {
        assert.equal(v.title, title);
        assert.equal(v.completed, false);
        assert.ok(Number.isInteger(v.id));
      },
    );
    id = task.id;
    await request('read', 'GET', '/api/todos/' + id, 200, undefined, (v) =>
      assert.deepEqual(v, task),
    );
    await request(
      'complete',
      'PATCH',
      `/api/todos/${id}/complete`,
      200,
      undefined,
      (v) => {
        assert.equal(v.id, id);
        assert.equal(v.completed, true);
      },
    );
    await request(
      'statistics',
      'GET',
      '/api/todos/statistics',
      200,
      undefined,
      (v) => {
        assert.ok(v.completed >= 1);
        assert.equal(v.total, v.pending + v.completed);
      },
    );
    await request('delete', 'DELETE', '/api/todos/' + id, 204, undefined, (v) =>
      assert.equal(v, null),
    );
    await request('missing', 'GET', '/api/todos/' + id, 404, undefined, (v) =>
      assert.equal(v.statusCode, 404),
    );
    id = undefined;
    await request('invalid', 'POST', '/api/todos', 400, { title: '' }, (v) =>
      assert.equal(v.statusCode, 400),
    );
  } finally {
    if (id !== undefined)
      await fetch(url + '/api/todos/' + id, {
        method: 'DELETE',
        signal: AbortSignal.timeout(3000),
      });
  }
  return { passed: results.length, results, durationMs: Date.now() - started };
}
module.exports = { smoke };
if (require.main === module)
  smoke(process.argv[2] || 'http://127.0.0.1:3000').then(
    (result) => console.log(JSON.stringify(result, null, 2)),
    (error) => {
      console.error(error);
      process.exitCode = 1;
    },
  );
