import { buildEmail, buildPassword } from '../../src/data/users';
import { expect } from '../../src/fixtures';
import { Given, Then, When } from './bdd';

Given('I am on the login page', async ({ loginPage }) => {
  await loginPage.open();
});

When("I enter the customer's e-mail and password", async ({ loginPage, customer }) => {
  await loginPage.login(customer.email, customer.password);
});

When("I enter the customer's e-mail and a wrong password", async ({ loginPage, customer }) => {
  await loginPage.login(customer.email, buildPassword());
});

When('I enter an e-mail that does not exist', async ({ loginPage }) => {
  await loginPage.login(buildEmail(), buildPassword());
});

When(
  'I enter a wrong password {int} times in a row',
  async ({ loginPage, customer }, times: number) => {
    for (let i = 0; i < times; i++) await loginPage.attemptLogin(customer.email, buildPassword());
  },
);

When(
  'I try to sign in with e-mail {string} and password {string}',
  async ({ loginPage }, email: string, password: string) => {
    await loginPage.login(email, password);
  },
);

When('I sign out', async ({ header }) => {
  await header.signOut();
});

When('I open My account without being signed in', async ({ accountPage }) => {
  await accountPage.open();
});

Then('I should see the My account page', async ({ accountPage }) => {
  await accountPage.verifyMyAccount();
});

Then("I should see the customer's name in the menu", async ({ header, customer }) => {
  await expect(header.userMenu).toHaveText(`${customer.first_name} ${customer.last_name}`);
});

Then('I should see the login error {string}', async ({ loginPage }, message: string) => {
  await expect(loginPage.errorMessage).toContainText(message);
});

Then(
  'the login field {string} should show the message {string}',
  async ({ loginPage }, field: string, message: string) => {
    await loginPage.verifyFieldError(field as 'email' | 'password', message);
  },
);

Then('I should see the sign in option in the menu', async ({ header }) => {
  await expect(header.signIn).toBeVisible();
  await expect(header.userMenu).toBeHidden();
});
