import { buildEmail } from '../../../src/data/users';
import { expect, test } from '../../../src/fixtures';
import { pageOf, fakeProduct, mockApi } from '../../../src/utils/mocks';

/*
 * With page.route we answer in place of the backend. It covers situations that are hard to
 * cause for real: server down, slow answers, declined payments.
 */
test.describe('UI with a mocked backend', { tag: ['@regression', '@mock'] }, () => {
  test('empty catalog shows a notice', async ({ page, homePage }) => {
    await mockApi(page, '/products', { json: pageOf([]) });

    await homePage.open();

    await expect(homePage.noResults).toBeVisible();
  });

  test('the page shows a loading state until the API answers', async ({ page, homePage }) => {
    let release = () => {};
    const delay = new Promise<void>((resolve) => (release = resolve));
    await mockApi(page, '/products', { json: pageOf([fakeProduct()]), delay });

    await homePage.open();
    await expect(homePage.skeletons.first()).toBeVisible();

    release();
    await expect(homePage.cardOf('Test Hammer')).toBeVisible();
    await expect(homePage.skeletons).toHaveCount(0);
  });

  test('a 500 error in the search does not break the page', async ({ page, homePage }) => {
    await homePage.open();
    await homePage.verifyProductsVisible();
    await mockApi(page, '/products/search', { status: 500, json: { message: 'Error' } });

    await homePage.search('Hammer');

    await expect(homePage.noResults).toBeVisible();
  });

  test('an out-of-stock product cannot be bought', async ({ page, productPage }) => {
    const product = fakeProduct({ in_stock: false });
    await mockApi(page, `/products/${product.id}`, { json: product });
    await mockApi(page, `/products/${product.id}/related`, { json: [] });

    await productPage.open(product.id);

    await expect(productPage.outOfStock).toHaveText('Out of stock');
    await expect(productPage.addToCart).toBeDisabled();
  });

  test('a payment declined by the provider shows the reason', async ({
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
      lastName: 'Test',
    });
    await checkoutPage.enterBillingAddress();
    await checkoutPage.fillPayment('credit-card');
    await checkoutPage.checkPayment();

    await expect(checkoutPage.paymentDeclined).toHaveText('Card declined');
    await expect(checkoutPage.confirmation).toBeHidden();
  });
});
