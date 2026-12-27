import { gerarEmail } from '../src/data/usuarios';
import type { ContatoPage } from '../src/pages/ContatoPage';
import { Given, Then, When } from './bdd';

const preencherComMensagem = (contatoPage: ContatoPage, mensagem: string) =>
  contatoPage.preencher({
    nome: 'Ana',
    sobrenome: 'Teste',
    email: gerarEmail(),
    assunto: 'Warranty',
    mensagem,
  });

Given('que estou na página de contato', async ({ contatoPage }) => {
  await contatoPage.acessar();
});

When('preencho o contato com dados válidos', async ({ contatoPage }) => {
  await preencherComMensagem(
    contatoPage,
    'Mensagem criada por um teste automatizado para validar o formulario.',
  );
});

When(
  'preencho o contato com uma mensagem de {int} caracteres',
  async ({ contatoPage }, tamanho: number) => {
    await preencherComMensagem(contatoPage, 'a'.repeat(tamanho));
  },
);

When(
  'anexo o arquivo {string} do tipo {string}',
  async ({ contatoPage }, nome: string, tipo: string) => {
    await contatoPage.anexar(nome, tipo);
  },
);

When('envio a mensagem', async ({ contatoPage }) => {
  await contatoPage.enviar();
});

Then('devo ver a confirmação de envio', async ({ contatoPage }) => {
  await contatoPage.validarConfirmacao();
});

Then(
  'devo ver no campo {string} do contato a mensagem {string}',
  async ({ contatoPage }, campo: string, mensagem: string) => {
    await contatoPage.validarErroNoCampo(campo, mensagem);
  },
);
