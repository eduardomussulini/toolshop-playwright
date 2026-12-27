import { expect, test } from '../../../src/fixtures';
import { userSchema } from '../../../src/schemas';

/*
 * Hybrid tests: the API sets up the scenario in no time and the UI is used only for what is
 * under test. The other way round works too: act in the UI, check through the API.
 */
test.describe('Hybrid tests (API + UI)', { tag: ['@regression', '@hybrid'] }, () => {
  test(
    'invoice created through the API is shown in the customer account',
    { tag: '@smoke' },
    async ({ api, customer, authenticate, accountPage }) => {
      const product = await api.findEcoProduct();
      const invoice = await api.setUpInvoice(customer.token, [
        { productId: product.id, quantity: 2 },
      ]);
      await authenticate(customer.token);

      await accountPage.openInvoices();
      await accountPage.openInvoice(invoice.invoice_number);

      await accountPage.verifyInvoiceDetails(invoice.invoice_number, product.name);
    },
  );

  test('favorite created through the API is shown in the UI and its removal reaches the API', async ({
    api,
    customer,
    authenticate,
    accountPage,
  }) => {
    const product = await api.findEcoProduct();
    expect((await api.addToFavorites(customer.token, product.id)).status()).toBe(201);
    await authenticate(customer.token);

    await accountPage.openFavorites();
    await accountPage.removeFavorite(product.name);
    await expect(accountPage.favorite(product.name)).toHaveCount(0);

    expect(await (await api.listFavorites(customer.token)).json()).toEqual([]);
  });

  test('name changed in the UI is saved in the backend', async ({
    api,
    customer,
    authenticate,
    accountPage,
  }) => {
    await authenticate(customer.token);

    await accountPage.openProfile();
    await accountPage.changeFirstName('Changed Name');

    const user = userSchema.parse(await (await api.currentUser(customer.token)).json());
    expect(user.first_name).toBe('Changed Name');
  });

  test('price in the UI matches the API', async ({ api, productPage }) => {
    const product = await api.findRegularProduct();

    await productPage.open(product.id);

    await expect(productPage.name).toContainText(product.name);
    await expect(productPage.price).toHaveText(product.price.toFixed(2));
  });
});
