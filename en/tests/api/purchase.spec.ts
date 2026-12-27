import { paymentData, type PaymentMethod } from '../../../src/data/payments';
import { expect, test } from '../../../src/fixtures';
import { cartSchema, invoiceSchema, favoriteSchema } from '../../../src/schemas';
import { calculateTotals } from '../../../src/utils/prices';

test.describe('API - Cart', { tag: '@regression' }, () => {
  test('add, change and remove items', { tag: '@smoke' }, async ({ api }) => {
    const product = await api.findEcoProduct();
    const id = await api.setUpCart();
    const readItems = async () => cartSchema.parse(await (await api.getCart(id)).json()).cart_items;

    expect((await api.addItem(id, product.id, 2)).status()).toBe(200);
    expect(await readItems()).toMatchObject([{ product_id: product.id, quantity: 2 }]);

    // Adding it again increases the same line instead of duplicating the product.
    await api.addItem(id, product.id, 1);
    expect(await readItems()).toMatchObject([{ product_id: product.id, quantity: 3 }]);

    expect((await api.changeQuantity(id, product.id, 5)).status()).toBe(200);
    expect(await readItems()).toMatchObject([{ product_id: product.id, quantity: 5 }]);

    expect((await api.removeItem(id, product.id)).status()).toBe(204);
    expect(await readItems()).toEqual([]);
  });

  // Boundary value analysis: 1 and 99 are accepted, 0 and 100 are not.
  for (const { quantity, status } of [
    { quantity: 0, status: 422 },
    { quantity: 1, status: 200 },
    { quantity: 99, status: 200 },
    { quantity: 100, status: 422 },
  ]) {
    test(`adding ${quantity} unit(s) returns ${status}`, async ({ api }) => {
      const product = await api.findEcoProduct();
      const id = await api.setUpCart();

      expect((await api.addItem(id, product.id, quantity)).status()).toBe(status);
    });
  }

  test('a deleted cart returns 404', async ({ api }) => {
    const id = await api.setUpCart();

    expect((await api.deleteCart(id)).status()).toBe(204);
    expect((await api.getCart(id)).status()).toBe(404);
  });
});

test.describe('API - Payment', { tag: '@regression' }, () => {
  const methods: PaymentMethod[] = [
    'bank-transfer',
    'cash-on-delivery',
    'credit-card',
    'buy-now-pay-later',
    'gift-card',
  ];

  for (const method of methods) {
    test(`valid payment with ${method}`, async ({ api }) => {
      const response = await api.checkPayment(method);

      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({ message: 'Payment was successful' });
    });
  }

  const invalidCards: { label: string; overrides: Record<string, string> }[] = [
    { label: 'number without hyphens', overrides: { credit_card_number: '0000000000000000' } },
    { label: 'expired card', overrides: { expiration_date: '01/2020' } },
    { label: '2-digit CVV', overrides: { cvv: '12' } },
    { label: 'name with digits', overrides: { card_holder_name: 'Ana 123' } },
  ];

  for (const { label, overrides } of invalidCards) {
    test(`card rejected: ${label}`, async ({ api }) => {
      const details = { ...paymentData('credit-card'), ...overrides };

      expect((await api.checkPayment('credit-card', details)).status()).toBe(422);
    });
  }
});

test.describe('API - Invoices', { tag: '@regression' }, () => {
  test(
    'invoice calculates subtotal, eco-friendly discount and total',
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

  test('guests cannot create or list invoices (401)', async ({ api }) => {
    const cartId = await api.setUpCart();

    const creation = await api.createInvoice(undefined, api.invoiceBody(cartId));

    expect(creation.status()).toBe(401);
    expect((await api.listInvoices()).status()).toBe(401);
  });

  // Classic security flaw (IDOR): change the id in the URL and see someone else's data.
  test("a customer cannot see another customer's invoice", async ({ api, createCustomer }) => {
    const [owner, intruder] = [await createCustomer(), await createCustomer()];
    const product = await api.findEcoProduct();
    const invoice = await api.setUpInvoice(owner.token, [{ productId: product.id, quantity: 1 }]);

    expect((await api.getInvoice(owner.token, invoice.id)).status()).toBe(200);
    expect((await api.getInvoice(intruder.token, invoice.id)).status()).toBe(404);
    expect(await api.customerInvoices(intruder.token)).toEqual([]);
  });
});

test.describe('API - Favorites and contact', { tag: '@regression' }, () => {
  test('add a favorite, reject the duplicate and delete it', async ({ api, customer }) => {
    const product = await api.findEcoProduct();

    const creation = await api.addToFavorites(customer.token, product.id);
    expect(creation.status()).toBe(201);
    const favorite = favoriteSchema.parse(await creation.json());

    expect((await api.addToFavorites(customer.token, product.id)).status()).toBe(409);
    expect((await api.deleteFavorite(customer.token, favorite.id)).status()).toBe(204);
    expect(await (await api.listFavorites(customer.token)).json()).toEqual([]);
  });

  test('guests get 401 on favorites', async ({ api }) => {
    expect((await api.listFavorites()).status()).toBe(401);
  });

  test('contact message is stored with status NEW', async ({ api }) => {
    const message = {
      name: 'Ana Test',
      email: 'ana@example.com',
      subject: 'warranty',
      message: 'Message created by an automated API test.',
    };

    const response = await api.sendMessage(message);

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ subject: 'warranty', status: 'NEW' });
  });
});
