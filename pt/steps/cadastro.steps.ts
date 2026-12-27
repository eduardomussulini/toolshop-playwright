import type { DataTable } from 'playwright-bdd';
import { buildRegistration, birthDateForAge } from '../../src/data/users';
import { expect } from '../../src/fixtures';
import { Given, Then, When } from './bdd';

Given('que estou na página de cadastro', async ({ registerPage }) => {
  await registerPage.open();
});

When('preencho o cadastro com dados válidos', async ({ registerPage, scenario }) => {
  scenario.registration = buildRegistration();
  scenario.address = await registerPage.fillForm(scenario.registration);
});

When('preencho o cadastro com o e-mail desse cliente', async ({ registerPage, customer }) => {
  await registerPage.fillForm(buildRegistration({ email: customer.email }));
});

When('preencho o cadastro com idade de {int} anos', async ({ registerPage }, age: number) => {
  await registerPage.fillForm(buildRegistration({ dob: birthDateForAge(age) }));
});

When('envio o cadastro', async ({ registerPage }) => {
  await registerPage.submit();
});

Then('devo conseguir entrar com o novo cadastro', async ({ loginPage, accountPage, scenario }) => {
  await loginPage.login(scenario.registration!.email, scenario.registration!.password);
  await accountPage.verifyMyAccount();
});

Then(
  'rua, cidade e estado devem ser preenchidos automaticamente',
  async ({ registerPage, scenario }) => {
    expect(scenario.address!.street).not.toBe('');
    await registerPage.verifyAddressFilled(scenario.address!);
  },
);

Then('devo visualizar o erro de cadastro {string}', async ({ registerPage }, message: string) => {
  await registerPage.verifySubmitError(message);
});

Then(
  'devo visualizar as mensagens de campo obrigatório:',
  async ({ registerPage }, table: DataTable) => {
    for (const { campo: field, mensagem: message } of table.hashes()) {
      await registerPage.verifyFieldError(field!, message!);
    }
  },
);
