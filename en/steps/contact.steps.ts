import { buildEmail } from '../../src/data/users';
import type { ContactPage } from '../../src/pages/ContactPage';
import { Given, Then, When } from './bdd';

const fillWithMessage = (contactPage: ContactPage, message: string) =>
  contactPage.fillForm({
    name: 'Ana',
    lastName: 'Test',
    email: buildEmail(),
    subject: 'Warranty',
    message,
  });

Given('I am on the contact page', async ({ contactPage }) => {
  await contactPage.open();
});

When('I fill in the contact form with valid data', async ({ contactPage }) => {
  await fillWithMessage(
    contactPage,
    'Message created by an automated test to validate the contact form.',
  );
});

When(
  'I fill in the contact form with a message of {int} characters',
  async ({ contactPage }, length: number) => {
    await fillWithMessage(contactPage, 'a'.repeat(length));
  },
);

When(
  'I attach the file {string} of type {string}',
  async ({ contactPage }, name: string, mimeType: string) => {
    await contactPage.attach(name, mimeType);
  },
);

When('I submit the message', async ({ contactPage }) => {
  await contactPage.submit();
});

Then('I should see the confirmation message', async ({ contactPage }) => {
  await contactPage.verifyConfirmation();
});

Then(
  'the contact field {string} should show the message {string}',
  async ({ contactPage }, field: string, message: string) => {
    await contactPage.verifyFieldError(field, message);
  },
);
