module.exports = {
  preset: 'react-native',
  roots: ['<rootDir>/src', '<rootDir>/__tests__'],
  moduleNameMapper: {
    '^sn-plugin-lib$': '<rootDir>/__mocks__/sn-plugin-lib.ts',
  },
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/index.ts'],
  coverageThreshold: {
    global: {lines: 80, branches: 80, functions: 80, statements: 80},
    './src/format/': {lines: 90, branches: 90, functions: 90, statements: 90},
    // More pure modules get >= 90% thresholds as they land (F3-F4).
  },
};
