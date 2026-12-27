import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../../src/fixtures';

/*
 * O axe encontra parte dos problemas de acessibilidade (WCAG) de forma automática.
 * O teste falha só com violações críticas NOVAS: o relatório completo vai anexado, e o que
 * já conhecemos fica em "conhecidas", com o motivo. Assim o teste vigia sem ficar sempre vermelho.
 */
const paginas: { nome: string; caminho: string; pronta: string; conhecidas: string[] }[] = [
  { nome: 'inicial', caminho: '/', pronta: 'product-name', conhecidas: [] },
  // O botão de mostrar a senha é só um ícone, sem nome para o leitor de tela (docs/ACHADOS.md).
  {
    nome: 'login',
    caminho: '/auth/login',
    pronta: 'login-submit',
    conhecidas: ['button-name'],
  },
  {
    nome: 'cadastro',
    caminho: '/auth/register',
    pronta: 'register-submit',
    conhecidas: ['button-name'],
  },
  { nome: 'contato', caminho: '/contact', pronta: 'contact-submit', conhecidas: [] },
];

test.describe('Acessibilidade', { tag: ['@regression', '@a11y'] }, () => {
  for (const { nome, caminho, pronta, conhecidas } of paginas) {
    test(`página ${nome} sem violações críticas novas`, async ({ page }, testInfo) => {
      await page.goto(caminho);
      await expect(page.getByTestId(pronta).first()).toBeVisible();

      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      await testInfo.attach('relatorio-axe.json', {
        body: JSON.stringify(violations, null, 2),
        contentType: 'application/json',
      });
      const novas = violations
        .filter((v) => v.impact === 'critical' && !conhecidas.includes(v.id))
        .map((v) => `${v.id}: ${v.help} (${v.nodes.length} elemento(s))`);
      expect(novas).toEqual([]);
    });
  }

  test('login funciona só com o teclado', async ({ page, loginPage, minhaContaPage, cliente }) => {
    await loginPage.acessar();

    await loginPage.email.focus();
    await page.keyboard.type(cliente.email);
    await page.keyboard.press('Tab');
    await expect(loginPage.senha).toBeFocused();
    await page.keyboard.type(cliente.password);
    await page.keyboard.press('Enter');

    await minhaContaPage.validarMinhaConta();
  });
});
