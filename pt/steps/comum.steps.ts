import { expect } from '../../src/fixtures';
import { Given, Then } from './bdd';

// Steps reaproveitados por mais de uma feature.

// Pedir a fixture "cliente" já cadastra o usuário pela API. Nos demais steps do mesmo
// cenário, o Playwright devolve este mesmo cliente.
Given('que existe um cliente cadastrado', async ({ customer }) => {
  expect(customer.id).toBeTruthy();
});

// Entra direto com o token: o login pela tela já é testado em login.feature.
Given('que estou logado no sistema', async ({ customer, authenticate, accountPage }) => {
  await authenticate(customer.token);
  await accountPage.open();
  await accountPage.verifyMyAccount();
});

Given('que estou na página de um produto disponível', async ({ api, scenario, productPage }) => {
  scenario.product = await api.findEcoProduct();
  await productPage.open(scenario.product.id);
});

Then('devo ver o aviso {string}', async ({ toast }, message: string) => {
  await toast.verifyMessage(message);
});

Then('devo ser levado para a página de login', async ({ loginPage }) => {
  await loginPage.verifyLoginPage();
});

Then('devo ver o título da página {string}', async ({ page }, title: string) => {
  await expect(page.getByTestId('page-title')).toHaveText(title);
});
