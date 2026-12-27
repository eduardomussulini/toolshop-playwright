import { faker } from '@faker-js/faker';
import { expect, test } from '../../../src/fixtures';
import { brandSchema, productPageSchema, productSchema } from '../../../src/schemas';

test.describe('API - Products', { tag: '@regression' }, () => {
  test(
    'listing follows the contract and the 9-item pagination',
    { tag: '@smoke' },
    async ({ api }) => {
      const response = await api.listProducts({ page: 1 });

      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      const result = productPageSchema.parse(await response.json());
      expect(result.per_page).toBe(9);
      expect(result.data.length).toBeLessThanOrEqual(9);
      expect(result.total).toBeGreaterThan(0);
    },
  );

  test('different pages do not repeat products', async ({ api }) => {
    const readIds = async (page: number) => {
      const response = await api.listProducts({ page, sort: 'name,asc' });
      return productPageSchema.parse(await response.json()).data.map((p) => p.id);
    };
    const [firstPage, secondPage] = [await readIds(1), await readIds(2)];

    expect(secondPage.length).toBeGreaterThan(0);
    expect(firstPage.filter((id) => secondPage.includes(id))).toEqual([]);
  });

  test('price filter respects the requested range', async ({ api }) => {
    const response = await api.listProducts({ between: 'price,10,20' });
    const { data } = productPageSchema.parse(await response.json());

    expect(data.length).toBeGreaterThan(0);
    for (const product of data) {
      expect(product.price, product.name).toBeGreaterThanOrEqual(10);
      expect(product.price, product.name).toBeLessThanOrEqual(20);
    }
  });

  test('descending price sorting', async ({ api }) => {
    const response = await api.listProducts({ sort: 'price,desc' });
    const { data } = productPageSchema.parse(await response.json());
    const prices = data.map((p) => p.price);

    expect(prices.length).toBeGreaterThan(1);
    expect(prices).toEqual(prices.toSorted((a, b) => b - a));
  });

  test('search returns only products with the term in their name', async ({ api }) => {
    const response = await api.searchProducts('pliers');
    const { data } = productPageSchema.parse(await response.json());

    expect(data.length).toBeGreaterThan(0);
    for (const product of data) expect(product.name.toLowerCase()).toContain('pliers');
  });

  for (const term of ['thisproductdoesnotexist', '@#$%']) {
    test(`searching for "${term}" returns an empty list, not an error`, async ({ api }) => {
      const response = await api.searchProducts(term);

      expect(response.status()).toBe(200);
      expect((await response.json()).data).toEqual([]);
    });
  }

  test('product details match the listing', async ({ api }) => {
    const product = await api.findEcoProduct();

    const response = await api.getProduct(product.id);

    expect(response.status()).toBe(200);
    const detail = productSchema.parse(await response.json());
    expect(detail).toMatchObject({ id: product.id, name: product.name, price: product.price });
  });

  test('related products share the category and exclude the product itself', async ({ api }) => {
    const product = await api.findEcoProduct();

    const related = (await (await api.relatedProducts(product.id)).json()) as {
      id: string;
      category: { id: string };
    }[];

    expect(related.map((r) => r.id)).not.toContain(product.id);
    for (const r of related) expect(r.category.id).toBe(product.category.id);
  });

  test('unknown product returns 404', async ({ api }) => {
    const response = await api.getProduct('unknown-id');

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ message: 'Requested item not found' });
  });
});

test.describe('API - Brands (CRUD and permissions)', { tag: '@regression' }, () => {
  const newBrand = () => {
    const code = faker.string.alphanumeric(10).toLowerCase();
    return { name: `QA Brand ${code}`, slug: `qa-brand-${code}` };
  };

  test(
    'full cycle: create, read, update and delete',
    { tag: '@smoke' },
    async ({ api, adminToken }) => {
      const data = newBrand();
      const updated = { name: `${data.name} v2`, slug: `${data.slug}-v2` };

      const creation = await api.createBrand(data);
      expect(creation.status()).toBe(201);
      const brand = brandSchema.parse(await creation.json());
      expect(brand).toMatchObject(data);

      expect((await api.updateBrand(brand.id, updated)).status()).toBe(200);
      expect(await (await api.getBrand(brand.id)).json()).toMatchObject(updated);

      expect((await api.deleteBrand(brand.id, adminToken)).status()).toBe(204);
      expect((await api.getBrand(brand.id)).status()).toBe(404);
    },
  );

  test('duplicate slug returns 409 and invalid slug returns 422', async ({ api, adminToken }) => {
    const data = newBrand();
    const brand = await api.setUpBrand(data);

    const duplicate = await api.createBrand(data);
    const invalid = await api.createBrand({ name: 'QA Brand', slug: 'with space' });
    await api.deleteBrand(brand.id, adminToken);

    expect(duplicate.status()).toBe(409);
    expect(invalid.status()).toBe(422);
  });

  test('only administrators can delete: guests get 401 and customers 403', async ({
    api,
    customer,
    adminToken,
  }) => {
    const brand = await api.setUpBrand(newBrand());

    const asGuest = await api.deleteBrand(brand.id);
    const asCustomer = await api.deleteBrand(brand.id, customer.token);
    const admin = await api.deleteBrand(brand.id, adminToken);

    expect([asGuest.status(), asCustomer.status(), admin.status()]).toEqual([401, 403, 204]);
  });
});
