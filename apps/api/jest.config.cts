module.exports = {
  displayName: 'unit',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  testMatch: ['<rootDir>/src/app/**/*.spec.ts'],
  collectCoverageFrom: ['src/app/**/*.ts', '!src/**/*.spec.ts'],
  coverageDirectory: '../../coverage/unit',
  coverageReporters: ['json-summary', 'lcov', 'html', 'text'],
  coverageThreshold: {
    global: { statements: 85, lines: 85, functions: 85, branches: 75 },
  },
};
