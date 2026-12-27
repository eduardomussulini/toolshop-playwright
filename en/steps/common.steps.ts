import { expect } from '../../src/fixtures';
import { Given, Then } from './bdd';

// Steps shared by more than one feature.

// Asking for the "customer" fixture registers the user through the API. In the other steps of
// the same scenario, Playwright hands over this same customer.
Given('there is a registered customer', async ({ customer }) => {
  expect(customer.id).toBeTruthy();
});

// Signs in with the token: logging in through the UI is already covered by login.feature.
Given('I am signed in', async ({ customer, authenticate, accountPage }) => {
  await authenticate(customer.token);
  await accountPage.open();
  await accountPage.verifyMyAccount();
});

Given('I am on the page of an available product', async ({ api, scenario, productPage }) => {
  scenario.product = await api.findEcoProduct();
  await productPage.open(scenario.product.id);
});

Then('I should see the notice {string}', async ({ toast }, message: string) => {
  await toast.verifyMessage(message);
});

Then('I should be taken to the login page', async ({ loginPage }) => {
  await loginPage.verifyLoginPage();
});

Then('I should see the page title {string}', async ({ page }, title: string) => {
  await expect(page.getByTestId('page-title')).toHaveText(title);
});
