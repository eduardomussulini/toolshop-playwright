import { expect } from '../../src/fixtures';
import { env } from '../../src/utils/env';
import { Then, When } from './bdd';

When('I sign in as an administrator', async ({ loginPage, adminPage }) => {
  await loginPage.login(env.admin.email, env.admin.password);
  await adminPage.verifyDashboard();
});

When('I search the admin area for a catalog product', async ({ api, scenario, adminPage }) => {
  scenario.product = await api.findRegularProduct();
  await adminPage.openProducts();
  await adminPage.searchProduct(scenario.product.name);
});

When('I try to open the admin dashboard', async ({ adminPage }) => {
  await adminPage.open();
});

Then('I should see the admin dashboard', async ({ adminPage }) => {
  await adminPage.verifyDashboard();
});

Then('I should see that product in the admin list', async ({ adminPage, scenario }) => {
  await expect(adminPage.productRow(scenario.product!.name)).toBeVisible();
});
