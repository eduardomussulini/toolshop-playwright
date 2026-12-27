import { expect } from '../../src/fixtures';
import { Given, Then, When } from './bdd';

Given(
  'que o produto já está nos meus favoritos',
  async ({ api, customer, scenario, productPage }) => {
    scenario.product = await api.findEcoProduct();
    const response = await api.addToFavorites(customer.token, scenario.product.id);
    expect(response.status()).toBe(201);
    await productPage.open(scenario.product.id);
  },
);

When('adiciono o produto aos favoritos', async ({ productPage }) => {
  await productPage.addToFavorites();
});

When('removo o produto dos favoritos', async ({ accountPage, scenario }) => {
  await accountPage.removeFavorite(scenario.product!.name);
});

Then('o produto deve aparecer nos meus favoritos', async ({ accountPage, scenario }) => {
  await accountPage.openFavorites();
  await expect(accountPage.favorite(scenario.product!.name)).toBeVisible();
});

Then('o produto não deve aparecer nos meus favoritos', async ({ accountPage, scenario }) => {
  await expect(accountPage.favorite(scenario.product!.name)).toHaveCount(0);
});
