import { expect, test } from '../../../src/fixtures';
import { pageOf, fakeProduct, mockApi } from '../../../src/utils/mocks';

/*
 * Compara a tela com uma imagem de referência. Na primeira vez rode:
 *   npm run test:visual:update
 * As referências dependem do sistema operacional, por isso este projeto fica fora do
 * "npm test" e da pipeline.
 */
test.describe('Regressão visual', { tag: '@visual' }, () => {
  test('formulário de login', async ({ page, loginPage }) => {
    await loginPage.open();

    await expect(page.getByTestId('login-form')).toHaveScreenshot('login.png');
  });

  test('cartões de produto', async ({ page, homePage }) => {
    // Dados simulados: sem isso, qualquer mudança de preço ou estoque acusaria diferença.
    await mockApi(page, '/products', {
      json: pageOf([
        fakeProduct(),
        fakeProduct({
          id: 'fake-product-2',
          name: 'Alicate Ecológico',
          co2_rating: 'A',
          is_eco_friendly: true,
        }),
        fakeProduct({ id: 'fake-product-3', name: 'Serra Esgotada', in_stock: false }),
      ]),
    });
    await homePage.open();
    await expect(homePage.cards).toHaveCount(3);

    await expect(homePage.cards.nth(0)).toHaveScreenshot('produto-comum.png');
    await expect(homePage.cards.nth(1)).toHaveScreenshot('produto-ecologico.png');
    await expect(homePage.cards.nth(2)).toHaveScreenshot('produto-sem-estoque.png');
  });
});
