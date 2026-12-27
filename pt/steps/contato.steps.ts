import { buildEmail } from '../../src/data/users';
import type { ContactPage } from '../../src/pages/ContactPage';
import { Given, Then, When } from './bdd';

const fillWithMessage = (contactPage: ContactPage, message: string) =>
  contactPage.fillForm({
    name: 'Ana',
    lastName: 'Teste',
    email: buildEmail(),
    subject: 'Warranty',
    message,
  });

Given('que estou na página de contato', async ({ contactPage }) => {
  await contactPage.open();
});

When('preencho o contato com dados válidos', async ({ contactPage }) => {
  await fillWithMessage(
    contactPage,
    'Mensagem criada por um teste automatizado para validar o formulario.',
  );
});

When(
  'preencho o contato com uma mensagem de {int} caracteres',
  async ({ contactPage }, length: number) => {
    await fillWithMessage(contactPage, 'a'.repeat(length));
  },
);

When(
  'anexo o arquivo {string} do tipo {string}',
  async ({ contactPage }, name: string, mimeType: string) => {
    await contactPage.attach(name, mimeType);
  },
);

When('envio a mensagem', async ({ contactPage }) => {
  await contactPage.submit();
});

Then('devo ver a confirmação de envio', async ({ contactPage }) => {
  await contactPage.verifyConfirmation();
});

Then(
  'devo ver no campo {string} do contato a mensagem {string}',
  async ({ contactPage }, field: string, message: string) => {
    await contactPage.verifyFieldError(field, message);
  },
);
