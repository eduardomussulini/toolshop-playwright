import { expect } from '../../src/fixtures';
import { env } from '../../src/utils/env';
import { Then, When } from './bdd';

When('entro como administrador', async ({ loginPage, adminPage }) => {
  await loginPage.login(env.admin.email, env.admin.password);
  await adminPage.verifyDashboard();
});

When('busco na administração por um produto do catálogo', async ({ api, scenario, adminPage }) => {
  scenario.product = await api.findRegularProduct();
  await adminPage.openProducts();
  await adminPage.searchProduct(scenario.product.name);
});

When('tento abrir o dashboard administrativo', async ({ adminPage }) => {
  await adminPage.open();
});

Then('devo ver o dashboard administrativo', async ({ adminPage }) => {
  await adminPage.verifyDashboard();
});

Then('devo ver esse produto na lista da administração', async ({ adminPage, scenario }) => {
  await expect(adminPage.productRow(scenario.product!.name)).toBeVisible();
});
