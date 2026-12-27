import { buildEmail, buildPassword } from '../../src/data/users';
import { expect } from '../../src/fixtures';
import { Given, Then, When } from './bdd';

Given('que estou na página de login', async ({ loginPage }) => {
  await loginPage.open();
});

When('informo o e-mail e a senha do cliente', async ({ loginPage, customer }) => {
  await loginPage.login(customer.email, customer.password);
});

When('informo o e-mail do cliente e uma senha incorreta', async ({ loginPage, customer }) => {
  await loginPage.login(customer.email, buildPassword());
});

When('informo um e-mail que não existe', async ({ loginPage }) => {
  await loginPage.login(buildEmail(), buildPassword());
});

When(
  'erro a senha do cliente {int} vezes seguidas',
  async ({ loginPage, customer }, times: number) => {
    for (let i = 0; i < times; i++) await loginPage.attemptLogin(customer.email, buildPassword());
  },
);

When(
  'tento entrar com e-mail {string} e senha {string}',
  async ({ loginPage }, email: string, password: string) => {
    await loginPage.login(email, password);
  },
);

When('saio do sistema', async ({ header }) => {
  await header.signOut();
});

When('acesso a página Minha conta sem estar logado', async ({ accountPage }) => {
  await accountPage.open();
});

Then('devo acessar a página Minha conta', async ({ accountPage }) => {
  await accountPage.verifyMyAccount();
});

Then('devo ver o nome do cliente no menu', async ({ header, customer }) => {
  await expect(header.userMenu).toHaveText(`${customer.first_name} ${customer.last_name}`);
});

Then('devo visualizar o erro de login {string}', async ({ loginPage }, message: string) => {
  await expect(loginPage.errorMessage).toContainText(message);
});

Then(
  'devo visualizar no campo {string} do login a mensagem {string}',
  async ({ loginPage }, field: string, message: string) => {
    await loginPage.verifyFieldError(field as 'email' | 'password', message);
  },
);

Then('devo ver a opção de entrar no menu', async ({ header }) => {
  await expect(header.signIn).toBeVisible();
  await expect(header.userMenu).toBeHidden();
});
