module.exports = {
  ...require('./jest.config.cts'),
  displayName: 'integration',
  testMatch: ['<rootDir>/src/integration/**/*.spec.ts'],
  coverageDirectory: '../../coverage/integration',
};
