import { paymentData, type PaymentMethod } from '../../src/data/payments';
import { buildEmail } from '../../src/data/users';
import { expect } from '../../src/fixtures';
import type { CheckoutPage } from '../../src/pages/CheckoutPage';
import { Given, Then, When } from './bdd';

const goToAddressAsGuest = async (checkoutPage: CheckoutPage) => {
  await checkoutPage.proceedFromCart();
  await checkoutPage.proceedAsGuest({
    email: buildEmail(),
    name: 'Convidado',
    lastName: 'Teste',
  });
};

When('sigo para o checkout como cliente logado', async ({ checkoutPage }) => {
  await checkoutPage.open();
  await checkoutPage.proceedFromCart();
  await checkoutPage.proceedAsSignedInCustomer();
});

When('sigo para o checkout como convidado', async ({ checkoutPage }) => {
  await goToAddressAsGuest(checkoutPage);
});

When('informo o endereço de cobrança', async ({ checkoutPage }) => {
  await checkoutPage.enterBillingAddress();
});

Given('que cheguei ao pagamento como convidado', async ({ checkoutPage }) => {
  await goToAddressAsGuest(checkoutPage);
  await checkoutPage.enterBillingAddress();
});

When('pago com {string}', async ({ checkoutPage, scenario }, method: string) => {
  await checkoutPage.fillPayment(method as PaymentMethod);
  await checkoutPage.checkPayment();
  scenario.invoiceNumber = await checkoutPage.confirmOrder();
});

When(
  'preencho o cartão com {string} igual a {string}',
  async ({ checkoutPage }, field: string, value: string) => {
    // Só um campo inválido por vez: se falhar, sabemos exatamente qual regra quebrou.
    await checkoutPage.fillPayment('credit-card', {
      ...paymentData('credit-card'),
      [field]: value,
    });
  },
);

Then('devo receber o número da fatura', async ({ scenario }) => {
  expect(scenario.invoiceNumber).toMatch(/^INV-\d+$/);
});

// Confere pela API que o pedido existe de verdade, e não só na mensagem da tela.
Then('a fatura deve constar na conta do cliente', async ({ api, customer, scenario }) => {
  const token = await api.createToken(customer.email, customer.password);
  const invoices = await api.customerInvoices(token);
  expect(invoices.map((f) => f.invoice_number)).toContain(scenario.invoiceNumber);
});

Then('devo ver o erro de pagamento {string}', async ({ page }, message: string) => {
  await expect(page.locator('.alert-danger').getByText(message)).toBeVisible();
});

Then('não devo conseguir finalizar o pagamento', async ({ checkoutPage }) => {
  await expect(checkoutPage.finishButton).toBeDisabled();
});
