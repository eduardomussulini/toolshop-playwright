import type { Page } from '@playwright/test';
import { env } from './env';

/** Complete fake product, used when the test controls the backend's answer. */
export const fakeProduct = (overrides: object = {}) => ({
  id: 'fake-product-1',
  name: 'Test Hammer',
  description: 'Fake product returned by a mock.',
  price: 10,
  is_location_offer: false,
  is_rental: false,
  co2_rating: 'C',
  in_stock: true,
  is_eco_friendly: false,
  category: { id: 'c1', name: 'Hammer', slug: 'hammer', parent_id: null },
  brand: { id: 'm1', name: 'Fake Brand' },
  product_image: {
    id: 'i1',
    file_name: 'hammer01.avif',
    by_name: 'QA',
    by_url: 'https://example.com',
    source_name: 'QA',
    source_url: 'https://example.com',
    title: 'Hammer',
  },
  specs: [],
  ...overrides,
});

export const pageOf = (items: object[]) => ({
  current_page: 1,
  data: items,
  from: items.length ? 1 : null,
  last_page: 1,
  per_page: 9,
  to: items.length || null,
  total: items.length,
});

/** Answers in place of the server. "path" is relative, for example "/products". */
export async function mockApi(
  page: Page,
  path: string,
  response: { status?: number; json: unknown; delay?: Promise<void> },
) {
  await page.route(
    (url) => url.href.startsWith(env.apiUrl) && url.pathname === path,
    async (route) => {
      await response.delay;
      await route.fulfill({ status: response.status ?? 200, json: response.json });
    },
  );
}
