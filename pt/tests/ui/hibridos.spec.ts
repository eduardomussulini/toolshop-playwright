import { expect, test } from '../../../src/fixtures';
import { userSchema } from '../../../src/schemas';

/*
 * Testes híbridos: a API prepara o cenário em milissegundos e a tela é usada só para
 * o que está sendo testado. Também vale o caminho inverso: agir na tela, conferir na API.
 */
test.describe('Testes híbridos (API + interface)', { tag: ['@regression', '@hybrid'] }, () => {
  test(
    'fatura criada pela API aparece na conta do cliente',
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

  test('favorito criado pela API aparece na tela e a remoção chega à API', async ({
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

  test('nome alterado na tela é gravado no backend', async ({
    api,
    customer,
    authenticate,
    accountPage,
  }) => {
    await authenticate(customer.token);

    await accountPage.openProfile();
    await accountPage.changeFirstName('Nome Alterado');

    const user = userSchema.parse(await (await api.currentUser(customer.token)).json());
    expect(user.first_name).toBe('Nome Alterado');
  });

  test('preço da tela é o mesmo da API', async ({ api, productPage }) => {
    const product = await api.findRegularProduct();

    await productPage.open(product.id);

    await expect(productPage.name).toContainText(product.name);
    await expect(productPage.price).toHaveText(product.price.toFixed(2));
  });
});
