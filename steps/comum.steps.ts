import { expect } from '../src/fixtures';
import { Given, Then } from './bdd';

// Steps reaproveitados por mais de uma feature.

// Pedir a fixture "cliente" já cadastra o usuário pela API. Nos demais steps do mesmo
// cenário, o Playwright devolve este mesmo cliente.
Given('que existe um cliente cadastrado', async ({ cliente }) => {
  expect(cliente.id).toBeTruthy();
});

// Entra direto com o token: o login pela tela já é testado em login.feature.
Given('que estou logado no sistema', async ({ cliente, autenticar, minhaContaPage }) => {
  await autenticar(cliente.token);
  await minhaContaPage.acessar();
  await minhaContaPage.validarMinhaConta();
});

Given('que estou na página de um produto disponível', async ({ api, contexto, produtoPage }) => {
  contexto.produto = await api.produtoEcologico();
  await produtoPage.acessar(contexto.produto.id);
});

Then('devo ver o aviso {string}', async ({ notificacao }, mensagem: string) => {
  await notificacao.validarMensagem(mensagem);
});

Then('devo ser levado para a página de login', async ({ loginPage }) => {
  await loginPage.validarPaginaLogin();
});

Then('devo ver o título da página {string}', async ({ page }, titulo: string) => {
  await expect(page.getByTestId('page-title')).toHaveText(titulo);
});
