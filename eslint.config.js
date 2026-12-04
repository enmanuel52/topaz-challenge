const { defineConfig, globalIgnores } = require('eslint/config');
const expo = require('eslint-config-expo/flat');
const prettier = require('eslint-config-prettier/flat');

// The database is an implementation detail of the mock server, and a slice is entered through
// its index.ts.
const BASE_PATTERNS = [
  {
    group: ['drizzle-orm', 'drizzle-orm/*', 'expo-sqlite'],
    message: 'Only src/mock-server may access the database.',
  },
  {
    group: ['@/features/*/*', '@/entities/*/*'],
    message: 'Import a slice through its index.ts, not its files.',
  },
];

/** Imports from a higher layer, or from another slice of the same one. */
function layerPattern(banned) {
  return banned.length === 0
    ? []
    : [
        {
          group: banned,
          message:
            'A layer imports only from the layers below it (app, features, entities, shared), never from another slice of its own.',
        },
      ];
}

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
  // Layers, top to bottom: app, features, entities, shared. Code imports only from layers below
  // its own, never from another slice of its layer, and only through a slice's index.ts.
  // Flat config replaces a rule's options instead of merging them, so each block repeats the base.
  ...[
    { files: ['src/**/*.{ts,tsx}'], banned: [] },
    { files: ['src/features/**/*.{ts,tsx}'], banned: ['@/app/*', '@/features/*'] },
    { files: ['src/entities/**/*.{ts,tsx}'], banned: ['@/app/*', '@/features/*', '@/entities/*'] },
    { files: ['src/shared/**/*.{ts,tsx}'], banned: ['@/app/*', '@/features/*', '@/entities/*'] },
  ].map(({ files, banned }) => ({
    files,
    ignores: ['src/mock-server/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [...BASE_PATTERNS, ...layerPattern(banned)] }],
    },
  })),
]);
