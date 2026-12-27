import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../../../src/fixtures';

/*
 * O axe encontra parte dos problemas de acessibilidade (WCAG) de forma automática.
 * O teste falha só com violações críticas NOVAS: o relatório completo vai anexado, e o que
 * já conhecemos fica em "knownViolations", com o motivo. Assim o teste vigia sem ficar sempre vermelho.
 */
const pages: { name: string; path: string; readyTestId: string; knownViolations: string[] }[] = [
  { name: 'inicial', path: '/', readyTestId: 'product-name', knownViolations: [] },
  // O botão de mostrar a senha é só um ícone, sem nome para o leitor de tela (docs/ACHADOS.md).
  {
    name: 'login',
    path: '/auth/login',
    readyTestId: 'login-submit',
    knownViolations: ['button-name'],
  },
  {
    name: 'cadastro',
    path: '/auth/register',
    readyTestId: 'register-submit',
    knownViolations: ['button-name'],
  },
  { name: 'contato', path: '/contact', readyTestId: 'contact-submit', knownViolations: [] },
];

test.describe('Acessibilidade', { tag: ['@regression', '@a11y'] }, () => {
  for (const { name, path, readyTestId, knownViolations } of pages) {
    test(`página ${name} sem violações críticas novas`, async ({ page }, testInfo) => {
      await page.goto(path);
      await expect(page.getByTestId(readyTestId).first()).toBeVisible();

      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      await testInfo.attach('relatorio-axe.json', {
        body: JSON.stringify(violations, null, 2),
        contentType: 'application/json',
      });
      const newViolations = violations
        .filter((v) => v.impact === 'critical' && !knownViolations.includes(v.id))
        .map((v) => `${v.id}: ${v.help} (${v.nodes.length} elemento(s))`);
      expect(newViolations).toEqual([]);
    });
  }

  test('login funciona só com o teclado', async ({ page, loginPage, accountPage, customer }) => {
    await loginPage.open();

    await loginPage.email.focus();
    await page.keyboard.type(customer.email);
    await page.keyboard.press('Tab');
    await expect(loginPage.password).toBeFocused();
    await page.keyboard.type(customer.password);
    await page.keyboard.press('Enter');

    await accountPage.verifyMyAccount();
  });
});
