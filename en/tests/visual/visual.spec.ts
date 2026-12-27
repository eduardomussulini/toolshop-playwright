import { expect, test } from '../../../src/fixtures';
import { pageOf, fakeProduct, mockApi } from '../../../src/utils/mocks';

/*
 * Compares the page against a baseline image. The first time, run:
 *   npm run test:visual:update
 * Baselines depend on the operating system, so this project stays out of "npm test" and the pipeline.
 */
test.describe('Visual regression', { tag: '@visual' }, () => {
  test('login form', async ({ page, loginPage }) => {
    await loginPage.open();

    await expect(page.getByTestId('login-form')).toHaveScreenshot('login.png');
  });

  test('product cards', async ({ page, homePage }) => {
    // Mocked data: otherwise any price or stock change would show up as a difference.
    await mockApi(page, '/products', {
      json: pageOf([
        fakeProduct(),
        fakeProduct({
          id: 'fake-product-2',
          name: 'Eco Pliers',
          co2_rating: 'A',
          is_eco_friendly: true,
        }),
        fakeProduct({ id: 'fake-product-3', name: 'Sold Out Saw', in_stock: false }),
      ]),
    });
    await homePage.open();
    await expect(homePage.cards).toHaveCount(3);

    await expect(homePage.cards.nth(0)).toHaveScreenshot('regular-product.png');
    await expect(homePage.cards.nth(1)).toHaveScreenshot('eco-product.png');
    await expect(homePage.cards.nth(2)).toHaveScreenshot('out-of-stock-product.png');
  });
});
