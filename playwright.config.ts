import { defineConfig, devices } from '@playwright/test';
import { cucumberReporter, defineBddConfig } from 'playwright-bdd';
import { env } from './src/utils/env';

// Turns the .feature files into Playwright tests (.features-gen folder, created by "bddgen").
const bddSuite = (language: 'pt' | 'en') =>
  defineBddConfig({
    featuresRoot: `${language}/features`,
    features: `${language}/features/**/*.feature`,
    steps: [`${language}/steps/**/*.ts`, 'src/fixtures/index.ts'],
    outputDir: `.features-gen/${language}`,
  });

const ptBdd = bddSuite('pt');
const enBdd = bddSuite('en');

const chrome = devices['Desktop Chrome'];
const phone = devices['Pixel 7'];

export default defineConfig({
  // Avoids starting right before the public site wipes its database (every hour, on the hour).
  globalSetup: './src/utils/databaseReset.ts',

  timeout: 60_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' },
  },

  fullyParallel: true,
  // Keeps a forgotten test.only from reaching the pipeline.
  forbidOnly: env.ci,
  retries: env.ci ? 2 : 0,
  // The site is public and shared: few workers, so we do not overload it.
  workers: env.ci ? 2 : 3,

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    cucumberReporter('html', { outputFile: 'cucumber-report/index.html' }),
  ],

  use: {
    baseURL: env.baseUrl,
    // Toolshop marks its elements with data-test instead of the default data-testid.
    testIdAttribute: 'data-test',
    // The site picks its language from the browser. English keeps the texts predictable.
    locale: 'en-US',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    // Evidence is kept only when something goes wrong.
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  projects: [
    // Suíte em português
    { name: 'pt-api', testDir: 'pt/tests/api' },
    { name: 'pt-bdd', testDir: ptBdd, use: { ...chrome } },
    { name: 'pt-ui', testDir: 'pt/tests/ui', use: { ...chrome } },
    { name: 'pt-mobile', testDir: 'pt/tests/mobile', use: { ...phone } },

    // English suite
    { name: 'en-api', testDir: 'en/tests/api' },
    { name: 'en-bdd', testDir: enBdd, use: { ...chrome } },
    { name: 'en-ui', testDir: 'en/tests/ui', use: { ...chrome } },
    { name: 'en-mobile', testDir: 'en/tests/mobile', use: { ...phone } },

    // On demand
    { name: 'firefox', testDir: enBdd, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testDir: enBdd, use: { ...devices['Desktop Safari'] } },
    { name: 'visual-pt', testDir: 'pt/tests/visual', use: { ...chrome } },
    { name: 'visual-en', testDir: 'en/tests/visual', use: { ...chrome } },
  ],
});
