import type { DataTable } from 'playwright-bdd';
import { gerarCadastro, nascimentoComIdade } from '../src/data/usuarios';
import { expect } from '../src/fixtures';
import { Given, Then, When } from './bdd';

Given('que estou na página de cadastro', async ({ cadastroPage }) => {
  await cadastroPage.acessar();
});

When('preencho o cadastro com dados válidos', async ({ cadastroPage, contexto }) => {
  contexto.cadastro = gerarCadastro();
  contexto.endereco = await cadastroPage.preencherFormulario(contexto.cadastro);
});

When('preencho o cadastro com o e-mail desse cliente', async ({ cadastroPage, cliente }) => {
  await cadastroPage.preencherFormulario(gerarCadastro({ email: cliente.email }));
});

When('preencho o cadastro com idade de {int} anos', async ({ cadastroPage }, idade: number) => {
  await cadastroPage.preencherFormulario(gerarCadastro({ dob: nascimentoComIdade(idade) }));
});

When('envio o cadastro', async ({ cadastroPage }) => {
  await cadastroPage.enviar();
});

Then(
  'devo conseguir entrar com o novo cadastro',
  async ({ loginPage, minhaContaPage, contexto }) => {
    await loginPage.realizarLogin(contexto.cadastro!.email, contexto.cadastro!.password);
    await minhaContaPage.validarMinhaConta();
  },
);

Then(
  'rua, cidade e estado devem ser preenchidos automaticamente',
  async ({ cadastroPage, contexto }) => {
    expect(contexto.endereco!.street).not.toBe('');
    await cadastroPage.validarEnderecoPreenchido(contexto.endereco!);
  },
);

Then('devo visualizar o erro de cadastro {string}', async ({ cadastroPage }, mensagem: string) => {
  await cadastroPage.validarErroNoEnvio(mensagem);
});

Then(
  'devo visualizar as mensagens de campo obrigatório:',
  async ({ cadastroPage }, tabela: DataTable) => {
    for (const { campo, mensagem } of tabela.hashes()) {
      await cadastroPage.validarErroNoCampo(campo!, mensagem!);
    }
  },
);
