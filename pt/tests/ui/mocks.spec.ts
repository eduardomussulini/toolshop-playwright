import { buildEmail } from '../../../src/data/users';
import { expect, test } from '../../../src/fixtures';
import { pageOf, fakeProduct, mockApi } from '../../../src/utils/mocks';

/*
 * Com page.route respondemos no lugar do backend. Serve para situações difíceis de
 * provocar de verdade: servidor fora do ar, resposta lenta, pagamento recusado.
 */
test.describe('Interface com backend simulado', { tag: ['@regression', '@mock'] }, () => {
  test('catálogo vazio mostra aviso', async ({ page, homePage }) => {
    await mockApi(page, '/products', { json: pageOf([]) });

    await homePage.open();

    await expect(homePage.noResults).toBeVisible();
  });

  test('enquanto a API não responde, a tela mostra o carregamento', async ({ page, homePage }) => {
    let release = () => {};
    const delay = new Promise<void>((resolve) => (release = resolve));
    await mockApi(page, '/products', { json: pageOf([fakeProduct()]), delay });

    await homePage.open();
    await expect(homePage.skeletons.first()).toBeVisible();

    release();
    await expect(homePage.cardOf('Test Hammer')).toBeVisible();
    await expect(homePage.skeletons).toHaveCount(0);
  });

  test('erro 500 na busca não quebra a página', async ({ page, homePage }) => {
    await homePage.open();
    await homePage.verifyProductsVisible();
    await mockApi(page, '/products/search', { status: 500, json: { message: 'Erro' } });

    await homePage.search('Hammer');

    await expect(homePage.noResults).toBeVisible();
  });

  test('produto sem estoque não pode ser comprado', async ({ page, productPage }) => {
    const product = fakeProduct({ in_stock: false });
    await mockApi(page, `/products/${product.id}`, { json: product });
    await mockApi(page, `/products/${product.id}/related`, { json: [] });

    await productPage.open(product.id);

    await expect(productPage.outOfStock).toHaveText('Out of stock');
    await expect(productPage.addToCart).toBeDisabled();
  });

  test('pagamento recusado pela operadora mostra o motivo', async ({
    page,
    api,
    useCart,
    checkoutPage,
  }) => {
    const product = await api.findEcoProduct();
    await useCart(await api.setUpCart([{ productId: product.id, quantity: 1 }]), 1);
    await mockApi(page, '/payment/check', { status: 422, json: { error: 'Card declined' } });

    await checkoutPage.open();
    await checkoutPage.proceedFromCart();
    await checkoutPage.proceedAsGuest({
      email: buildEmail(),
      name: 'Ana',
      lastName: 'Teste',
    });
    await checkoutPage.enterBillingAddress();
    await checkoutPage.fillPayment('credit-card');
    await checkoutPage.checkPayment();

    await expect(checkoutPage.paymentDeclined).toHaveText('Card declined');
    await expect(checkoutPage.confirmation).toBeHidden();
  });
});
