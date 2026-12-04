const expoPreset = require('jest-expo/jest-preset');

const shared = {
  moduleNameMapper: { '\\.css$': '<rootDir>/test/style-mock.js', '^@/(.*)$': '<rootDir>/src/$1' },
  clearMocks: true,
};

/** @type {import('jest').Config} */
module.exports = {
  // Logic lives in .ts and screens in .tsx. Files that no test imports count as uncovered.
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.{d,test}.ts',
    '!src/**/index.ts',
    '!src/mock-server/test/**',
  ],
  coverageThreshold: { global: { statements: 80, branches: 80, functions: 80, lines: 80 } },
  projects: [
    {
      // Mock server: plain Node, with better-sqlite3 standing in for expo-sqlite.
      ...shared,
      displayName: 'server',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/src/mock-server/**/*.test.ts'],
      transform: { '\\.[jt]sx?$': 'babel-jest' },
    },
    {
      ...shared,
      displayName: 'app',
      preset: 'jest-expo',
      testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
      testPathIgnorePatterns: ['/node_modules/', '<rootDir>/src/mock-server/'],
      // FlashList and Immer ship ES modules, which Jest can only load once compiled.
      transformIgnorePatterns: expoPreset.transformIgnorePatterns.map((pattern) =>
        pattern.replace('(?!', '(?!@shopify/flash-list|immer|'),
      ),
      // Reanimated's web implementation, since there is no UI thread here.
      resolver: 'react-native-reanimated/jest/resolver.js',
      setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],
    },
  ],
};
