import type { DataTable } from 'playwright-bdd';
import { buildRegistration, birthDateForAge } from '../../src/data/users';
import { expect } from '../../src/fixtures';
import { Given, Then, When } from './bdd';

Given('I am on the registration page', async ({ registerPage }) => {
  await registerPage.open();
});

When('I fill in the registration with valid data', async ({ registerPage, scenario }) => {
  scenario.registration = buildRegistration();
  scenario.address = await registerPage.fillForm(scenario.registration);
});

When(
  "I fill in the registration with that customer's e-mail",
  async ({ registerPage, customer }) => {
    await registerPage.fillForm(buildRegistration({ email: customer.email }));
  },
);

When('I fill in the registration with an age of {int}', async ({ registerPage }, age: number) => {
  await registerPage.fillForm(buildRegistration({ dob: birthDateForAge(age) }));
});

When('I submit the registration', async ({ registerPage }) => {
  await registerPage.submit();
});

Then(
  'I should be able to sign in with the new account',
  async ({ loginPage, accountPage, scenario }) => {
    await loginPage.login(scenario.registration!.email, scenario.registration!.password);
    await accountPage.verifyMyAccount();
  },
);

Then(
  'street, city and state should be filled in automatically',
  async ({ registerPage, scenario }) => {
    expect(scenario.address!.street).not.toBe('');
    await registerPage.verifyAddressFilled(scenario.address!);
  },
);

Then('I should see the registration error {string}', async ({ registerPage }, message: string) => {
  await registerPage.verifySubmitError(message);
});

Then('I should see the required field messages:', async ({ registerPage }, table: DataTable) => {
  for (const { field, message } of table.hashes()) {
    await registerPage.verifyFieldError(field!, message!);
  }
});
