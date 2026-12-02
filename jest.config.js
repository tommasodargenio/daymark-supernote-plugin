module.exports = {
  preset: 'react-native',
  roots: ['<rootDir>/src', '<rootDir>/__tests__'],
  moduleNameMapper: {
    '^sn-plugin-lib$': '<rootDir>/__mocks__/sn-plugin-lib.ts',
    '^react-native-fs$': '<rootDir>/__mocks__/react-native-fs.ts',
  },
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/index.ts'],
  coverageThreshold: {
    global: {lines: 80, branches: 80, functions: 80, statements: 80},
    './src/format/': {lines: 90, branches: 90, functions: 90, statements: 90},
    './src/layout/': {lines: 95, branches: 95, functions: 95, statements: 95},
    './src/settings/': {lines: 90, branches: 90, functions: 90, statements: 90},
  },
};
