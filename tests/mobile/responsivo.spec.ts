import { expect, test } from '../../src/fixtures';

test.describe('Site no celular', { tag: ['@regression', '@mobile'] }, () => {
  test('menu fica recolhido e abre pelo botão', async ({ homePage, cabecalho, contatoPage }) => {
    await homePage.acessar();
    await expect(cabecalho.contato).toBeHidden();

    await cabecalho.botaoMenuMobile.click();
    await cabecalho.contato.click();

    await contatoPage.preencher({ nome: 'Ana' });
  });

  test('página não tem rolagem horizontal', async ({ page, homePage }) => {
    await homePage.acessar();
    await homePage.validarVitrine();

    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(sobra).toBeLessThanOrEqual(0);
  });
});
