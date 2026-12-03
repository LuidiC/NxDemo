const assert = require('node:assert/strict');
async function health(url) {
  const response = await fetch(url + '/api/health', {
    signal: AbortSignal.timeout(2500),
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, 'ok');
  assert.ok(Number.isFinite(Date.parse(body.timestamp)));
  assert.ok(Number.isFinite(body.uptime) && body.uptime >= 0);
  return body;
}
module.exports = { health };
if (require.main === module)
  health('http://127.0.0.1:' + (process.env.PORT || 3000)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
