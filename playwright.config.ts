import { defineConfig, devices } from '@playwright/test';
import { cucumberReporter, defineBddConfig } from 'playwright-bdd';
import { env } from './src/utils/env';

// Transforma os arquivos .feature em testes Playwright (pasta .features-gen, gerada pelo "bddgen").
const pastaBdd = defineBddConfig({
  features: 'features/**/*.feature',
  steps: ['steps/**/*.ts', 'src/fixtures/index.ts'],
});

export default defineConfig({
  timeout: 60_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' },
  },

  fullyParallel: true,
  // Impede que um test.only esquecido chegue à pipeline.
  forbidOnly: env.ci,
  retries: env.ci ? 2 : 0,
  // O site é público e compartilhado: poucos workers para não sobrecarregá-lo.
  workers: env.ci ? 2 : 3,

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    cucumberReporter('html', { outputFile: 'cucumber-report/index.html' }),
  ],

  use: {
    baseURL: env.baseUrl,
    // O Toolshop marca os elementos com data-test, e não com o padrão data-testid.
    testIdAttribute: 'data-test',
    // O site escolhe o idioma pelo navegador. Fixamos inglês para os textos serem previsíveis.
    locale: 'en-US',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    // Evidências só quando algo dá errado.
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  projects: [
    { name: 'api', testDir: 'tests/api' },
    { name: 'bdd', testDir: pastaBdd, use: { ...devices['Desktop Chrome'] } },
    { name: 'bdd-firefox', testDir: pastaBdd, use: { ...devices['Desktop Firefox'] } },
    { name: 'bdd-webkit', testDir: pastaBdd, use: { ...devices['Desktop Safari'] } },
    { name: 'ui', testDir: 'tests/ui', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', testDir: 'tests/mobile', use: { ...devices['Pixel 7'] } },
    { name: 'visual', testDir: 'tests/visual', use: { ...devices['Desktop Chrome'] } },
  ],
});
