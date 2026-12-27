import { expect, test } from '../../src/fixtures';
import { paginaDe, produtoFicticio, simular } from '../../src/utils/mocks';

/*
 * Compara a tela com uma imagem de referência. Na primeira vez rode:
 *   npm run test:visual:atualizar
 * As referências dependem do sistema operacional, por isso este projeto fica fora do
 * "npm test" e da pipeline.
 */
test.describe('Regressão visual', { tag: '@visual' }, () => {
  test('formulário de login', async ({ page, loginPage }) => {
    await loginPage.acessar();

    await expect(page.getByTestId('login-form')).toHaveScreenshot('login.png');
  });

  test('cartões de produto', async ({ page, homePage }) => {
    // Dados simulados: sem isso, qualquer mudança de preço ou estoque acusaria diferença.
    await simular(page, '/products', {
      json: paginaDe([
        produtoFicticio(),
        produtoFicticio({
          id: 'produto-ficticio-2',
          name: 'Alicate Ecológico',
          co2_rating: 'A',
          is_eco_friendly: true,
        }),
        produtoFicticio({ id: 'produto-ficticio-3', name: 'Serra Esgotada', in_stock: false }),
      ]),
    });
    await homePage.acessar();
    await expect(homePage.cartoes).toHaveCount(3);

    await expect(homePage.cartoes.nth(0)).toHaveScreenshot('produto-comum.png');
    await expect(homePage.cartoes.nth(1)).toHaveScreenshot('produto-ecologico.png');
    await expect(homePage.cartoes.nth(2)).toHaveScreenshot('produto-sem-estoque.png');
  });
});
