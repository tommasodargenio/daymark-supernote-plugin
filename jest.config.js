module.exports = {
  preset: 'react-native',
  roots: ['<rootDir>/src', '<rootDir>/__tests__'],
  moduleNameMapper: {
    '^sn-plugin-lib$': '<rootDir>/__mocks__/sn-plugin-lib.ts',
  },
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/index.ts'],
  coverageThreshold: {
    global: {lines: 80, branches: 80, functions: 80, statements: 80},
    // Pure modules get >= 90% thresholds as they land (F2-F4).
  },
};
