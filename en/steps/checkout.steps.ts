import { paymentData, type PaymentMethod } from '../../src/data/payments';
import { buildEmail } from '../../src/data/users';
import { expect } from '../../src/fixtures';
import type { CheckoutPage } from '../../src/pages/CheckoutPage';
import { Given, Then, When } from './bdd';

const goToAddressAsGuest = async (checkoutPage: CheckoutPage) => {
  await checkoutPage.proceedFromCart();
  await checkoutPage.proceedAsGuest({
    email: buildEmail(),
    name: 'Guest',
    lastName: 'Test',
  });
};

When('I go to checkout as a signed-in customer', async ({ checkoutPage }) => {
  await checkoutPage.open();
  await checkoutPage.proceedFromCart();
  await checkoutPage.proceedAsSignedInCustomer();
});

When('I go to checkout as a guest', async ({ checkoutPage }) => {
  await goToAddressAsGuest(checkoutPage);
});

When('I enter the billing address', async ({ checkoutPage }) => {
  await checkoutPage.enterBillingAddress();
});

Given('I have reached the payment step as a guest', async ({ checkoutPage }) => {
  await goToAddressAsGuest(checkoutPage);
  await checkoutPage.enterBillingAddress();
});

When('I pay with {string}', async ({ checkoutPage, scenario }, method: string) => {
  await checkoutPage.fillPayment(method as PaymentMethod);
  await checkoutPage.checkPayment();
  scenario.invoiceNumber = await checkoutPage.confirmOrder();
});

When(
  'I fill in the card with {string} set to {string}',
  async ({ checkoutPage }, field: string, value: string) => {
    // One invalid field at a time: if it fails, we know exactly which rule broke.
    await checkoutPage.fillPayment('credit-card', {
      ...paymentData('credit-card'),
      [field]: value,
    });
  },
);

Then('I should get the invoice number', async ({ scenario }) => {
  expect(scenario.invoiceNumber).toMatch(/^INV-\d+$/);
});

// Checks through the API that the order really exists, not just the message on the screen.
Then(
  "the invoice should be listed in the customer's account",
  async ({ api, customer, scenario }) => {
    const token = await api.createToken(customer.email, customer.password);
    const invoices = await api.customerInvoices(token);
    expect(invoices.map((f) => f.invoice_number)).toContain(scenario.invoiceNumber);
  },
);

Then('I should see the payment error {string}', async ({ page }, message: string) => {
  await expect(page.locator('.alert-danger').getByText(message)).toBeVisible();
});

Then('I should not be able to complete the payment', async ({ checkoutPage }) => {
  await expect(checkoutPage.finishButton).toBeDisabled();
});
