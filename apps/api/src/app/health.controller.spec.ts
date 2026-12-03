import { HealthController } from './health.controller';
it('returns a valid health contract', () => {
  const response = new HealthController().check();
  expect(response.status).toBe('ok');
  expect(Number.isFinite(Date.parse(response.timestamp))).toBe(true);
  expect(response.uptime).toEqual(expect.any(Number));
  expect(response.uptime).toBeGreaterThanOrEqual(0);
});
