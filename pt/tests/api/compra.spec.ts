import { paymentData, type PaymentMethod } from '../../../src/data/payments';
import { expect, test } from '../../../src/fixtures';
import { cartSchema, invoiceSchema, favoriteSchema } from '../../../src/schemas';
import { calculateTotals } from '../../../src/utils/prices';

test.describe('API - Carrinho', { tag: '@regression' }, () => {
  test('adicionar, alterar e remover itens', { tag: '@smoke' }, async ({ api }) => {
    const product = await api.findEcoProduct();
    const id = await api.setUpCart();
    const readItems = async () => cartSchema.parse(await (await api.getCart(id)).json()).cart_items;

    expect((await api.addItem(id, product.id, 2)).status()).toBe(200);
    expect(await readItems()).toMatchObject([{ product_id: product.id, quantity: 2 }]);

    // Adicionar de novo soma na mesma linha, em vez de duplicar o produto.
    await api.addItem(id, product.id, 1);
    expect(await readItems()).toMatchObject([{ product_id: product.id, quantity: 3 }]);

    expect((await api.changeQuantity(id, product.id, 5)).status()).toBe(200);
    expect(await readItems()).toMatchObject([{ product_id: product.id, quantity: 5 }]);

    expect((await api.removeItem(id, product.id)).status()).toBe(204);
    expect(await readItems()).toEqual([]);
  });

  // Análise de valor limite: 1 e 99 são aceitos, 0 e 100 não.
  for (const { quantity, status } of [
    { quantity: 0, status: 422 },
    { quantity: 1, status: 200 },
    { quantity: 99, status: 200 },
    { quantity: 100, status: 422 },
  ]) {
    test(`adicionar ${quantity} unidade(s) devolve ${status}`, async ({ api }) => {
      const product = await api.findEcoProduct();
      const id = await api.setUpCart();

      expect((await api.addItem(id, product.id, quantity)).status()).toBe(status);
    });
  }

  test('carrinho excluído devolve 404 na consulta', async ({ api }) => {
    const id = await api.setUpCart();

    expect((await api.deleteCart(id)).status()).toBe(204);
    expect((await api.getCart(id)).status()).toBe(404);
  });
});

test.describe('API - Pagamento', { tag: '@regression' }, () => {
  const methods: PaymentMethod[] = [
    'bank-transfer',
    'cash-on-delivery',
    'credit-card',
    'buy-now-pay-later',
    'gift-card',
  ];

  for (const method of methods) {
    test(`pagamento válido com ${method}`, async ({ api }) => {
      const response = await api.checkPayment(method);

      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({ message: 'Payment was successful' });
    });
  }

  const invalidCards: { label: string; overrides: Record<string, string> }[] = [
    { label: 'número sem hifens', overrides: { credit_card_number: '0000000000000000' } },
    { label: 'cartão vencido', overrides: { expiration_date: '01/2020' } },
    { label: 'CVV com 2 dígitos', overrides: { cvv: '12' } },
    { label: 'nome com números', overrides: { card_holder_name: 'Ana 123' } },
  ];

  for (const { label, overrides } of invalidCards) {
    test(`cartão recusado: ${label}`, async ({ api }) => {
      const details = { ...paymentData('credit-card'), ...overrides };

      expect((await api.checkPayment('credit-card', details)).status()).toBe(422);
    });
  }
});

test.describe('API - Faturas', { tag: '@regression' }, () => {
  test(
    'fatura calcula subtotal, desconto ecológico e total',
    { tag: '@smoke' },
    async ({ api, customer }) => {
      const product = await api.findEcoProduct();
      const cartId = await api.setUpCart([{ productId: product.id, quantity: 3 }]);

      const response = await api.createInvoice(customer.token, api.invoiceBody(cartId));

      expect(response.status()).toBe(201);
      const invoice = invoiceSchema.parse(await response.json());
      const expected = calculateTotals([{ price: product.price, quantity: 3, ecoProduct: true }]);
      expect(invoice.subtotal).toBeCloseTo(expected.subtotal, 1);
      expect(invoice.total).toBeCloseTo(expected.total, 1);
    },
  );

  test('visitante não cria nem lista faturas (401)', async ({ api }) => {
    const cartId = await api.setUpCart();

    const creation = await api.createInvoice(undefined, api.invoiceBody(cartId));

    expect(creation.status()).toBe(401);
    expect((await api.listInvoices()).status()).toBe(401);
  });

  // Falha clássica de segurança (IDOR): trocar o id na URL e ver dados de outra pessoa.
  test('cliente não enxerga a fatura de outro cliente', async ({ api, createCustomer }) => {
    const [owner, intruder] = [await createCustomer(), await createCustomer()];
    const product = await api.findEcoProduct();
    const invoice = await api.setUpInvoice(owner.token, [{ productId: product.id, quantity: 1 }]);

    expect((await api.getInvoice(owner.token, invoice.id)).status()).toBe(200);
    expect((await api.getInvoice(intruder.token, invoice.id)).status()).toBe(404);
    expect(await api.customerInvoices(intruder.token)).toEqual([]);
  });
});

test.describe('API - Favoritos e contato', { tag: '@regression' }, () => {
  test('favoritar, impedir repetição e excluir', async ({ api, customer }) => {
    const product = await api.findEcoProduct();

    const creation = await api.addToFavorites(customer.token, product.id);
    expect(creation.status()).toBe(201);
    const favorite = favoriteSchema.parse(await creation.json());

    expect((await api.addToFavorites(customer.token, product.id)).status()).toBe(409);
    expect((await api.deleteFavorite(customer.token, favorite.id)).status()).toBe(204);
    expect(await (await api.listFavorites(customer.token)).json()).toEqual([]);
  });

  test('visitante recebe 401 nos favoritos', async ({ api }) => {
    expect((await api.listFavorites()).status()).toBe(401);
  });

  test('mensagem de contato é registrada com status NEW', async ({ api }) => {
    const message = {
      name: 'Ana Teste',
      email: 'ana@example.com',
      subject: 'warranty',
      message: 'Mensagem criada por um teste automatizado de API.',
    };

    const response = await api.sendMessage(message);

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ subject: 'warranty', status: 'NEW' });
  });
});
