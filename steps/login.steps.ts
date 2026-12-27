import { gerarEmail, gerarSenha } from '../src/data/usuarios';
import { expect } from '../src/fixtures';
import { Given, Then, When } from './bdd';

Given('que estou na página de login', async ({ loginPage }) => {
  await loginPage.acessar();
});

When('informo o e-mail e a senha do cliente', async ({ loginPage, cliente }) => {
  await loginPage.realizarLogin(cliente.email, cliente.password);
});

When('informo o e-mail do cliente e uma senha incorreta', async ({ loginPage, cliente }) => {
  await loginPage.realizarLogin(cliente.email, gerarSenha());
});

When('informo um e-mail que não existe', async ({ loginPage }) => {
  await loginPage.realizarLogin(gerarEmail(), gerarSenha());
});

When(
  'erro a senha do cliente {int} vezes seguidas',
  async ({ loginPage, cliente }, vezes: number) => {
    for (let i = 0; i < vezes; i++) await loginPage.tentarLogin(cliente.email, gerarSenha());
  },
);

When(
  'tento entrar com e-mail {string} e senha {string}',
  async ({ loginPage }, email: string, senha: string) => {
    await loginPage.realizarLogin(email, senha);
  },
);

When('saio do sistema', async ({ cabecalho }) => {
  await cabecalho.sair();
});

When('acesso a página Minha conta sem estar logado', async ({ minhaContaPage }) => {
  await minhaContaPage.acessar();
});

Then('devo acessar a página Minha conta', async ({ minhaContaPage }) => {
  await minhaContaPage.validarMinhaConta();
});

Then('devo ver o nome do cliente no menu', async ({ cabecalho, cliente }) => {
  await expect(cabecalho.menuDoUsuario).toHaveText(`${cliente.first_name} ${cliente.last_name}`);
});

Then('devo visualizar o erro de login {string}', async ({ loginPage }, mensagem: string) => {
  await expect(loginPage.mensagemDeErro).toContainText(mensagem);
});

Then(
  'devo visualizar no campo {string} do login a mensagem {string}',
  async ({ loginPage }, campo: string, mensagem: string) => {
    await loginPage.validarErroNoCampo(campo as 'email' | 'password', mensagem);
  },
);

Then('devo ver a opção de entrar no menu', async ({ cabecalho }) => {
  await expect(cabecalho.entrar).toBeVisible();
  await expect(cabecalho.menuDoUsuario).toBeHidden();
});
