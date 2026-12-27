import { expect } from '../../src/fixtures';
import { Given, Then, When } from './bdd';

Given(
  'the product is already in my favorites',
  async ({ api, customer, scenario, productPage }) => {
    scenario.product = await api.findEcoProduct();
    const response = await api.addToFavorites(customer.token, scenario.product.id);
    expect(response.status()).toBe(201);
    await productPage.open(scenario.product.id);
  },
);

When('I add the product to my favorites', async ({ productPage }) => {
  await productPage.addToFavorites();
});

When('I remove the product from my favorites', async ({ accountPage, scenario }) => {
  await accountPage.removeFavorite(scenario.product!.name);
});

Then('the product should be listed in my favorites', async ({ accountPage, scenario }) => {
  await accountPage.openFavorites();
  await expect(accountPage.favorite(scenario.product!.name)).toBeVisible();
});

Then('the product should not be listed in my favorites', async ({ accountPage, scenario }) => {
  await expect(accountPage.favorite(scenario.product!.name)).toHaveCount(0);
});
