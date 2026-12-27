import js from '@eslint/js';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['node_modules', '.features-gen', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: { process: 'readonly', console: 'readonly' } },
  },
  {
    files: ['src/**/*.ts', 'pt/**/*.ts', 'en/**/*.ts'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // A forgotten "await" is the number one cause of flaky Playwright tests.
      '@typescript-eslint/no-floating-promises': 'error',
      // A fixture with no dependencies has to be written as "async ({}, use)".
      'no-empty-pattern': ['error', { allowObjectPatternsAsParameters: true }],
    },
  },
  {
    ...playwright.configs['flat/recommended'],
    files: ['pt/tests/**/*.ts', 'en/tests/**/*.ts'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-focused-test': 'error',
      // The pages' "verify..." methods also contain assertions.
      'playwright/expect-expect': ['warn', { assertFunctionPatterns: ['verify'] }],
    },
  },
);
