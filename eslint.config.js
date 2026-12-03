const { defineConfig, globalIgnores } = require('eslint/config');
const expo = require('eslint-config-expo/flat');
const prettier = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  globalIgnores([
    'dist/*',
    'coverage/*',
    'ios/*',
    'android/*',
    '.expo/*',
    'src/uniwind-types.d.ts',
  ]),
  expo,
  prettier,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-console': 'error',
    },
  },
  {
    // The database is an implementation detail of the mock server.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/mock-server/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['drizzle-orm', 'drizzle-orm/*', 'expo-sqlite'],
              message: 'Only src/mock-server may access the database.',
            },
          ],
        },
      ],
    },
  },
]);
