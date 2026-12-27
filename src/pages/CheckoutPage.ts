import { expect, type Locator, type Page } from '@playwright/test';
import { paymentData, type PaymentMethod } from '../data/payments';
import { toNumber } from '../utils/prices';
import { fillAddressByPostcode } from './postcodeAddress';

/** The four checkout steps: cart, identification, address and payment. */
export class CheckoutPage {
  readonly rows: Locator;
  readonly total: Locator;
  readonly ecoDiscount: Locator;
  readonly emptyCartMessage: Locator;
  readonly finishButton: Locator;
  readonly paymentApproved: Locator;
  readonly paymentDeclined: Locator;
  readonly confirmation: Locator;

  constructor(private readonly page: Page) {
    this.rows = page.getByRole('row').filter({ has: page.getByTestId('product-title') });
    this.total = page.getByTestId('cart-total');
    this.ecoDiscount = page.getByTestId('cart-eco-discount');
    this.emptyCartMessage = page.getByText('The cart is empty. Nothing to display.');
    this.finishButton = page.getByTestId('finish');
    this.paymentApproved = page.getByTestId('payment-success-message');
    this.paymentDeclined = page.getByTestId('payment-error-message');
    this.confirmation = page.locator('#order-confirmation');
  }

  async open() {
    await this.page.goto('/checkout');
  }

  // ---------- Step 1: cart ----------

  rowOf(product: string): Locator {
    return this.rows.filter({ has: this.page.getByText(product, { exact: true }) });
  }

  async changeQuantity(product: string, quantity: number) {
    const field = this.rowOf(product).getByTestId('product-quantity');
    await field.fill(String(quantity));
    // The page only recalculates when the field loses focus.
    await field.blur();
  }

  async removeProduct(product: string) {
    // The remove button has no data-test and no accessible text, so CSS is all that is left.
    await this.rowOf(product).locator('a.btn-danger').click();
  }

  async verifyTotal(expected: number) {
    // Reads again until it matches, because the total is recalculated asynchronously.
    await expect
      .poll(async () => toNumber(await this.total.innerText()), { message: 'cart total' })
      .toBeCloseTo(expected, 1);
  }

  async proceedFromCart() {
    await this.page.getByTestId('proceed-1').click();
  }

  // ---------- Step 2: identification ----------

  async proceedAsSignedInCustomer() {
    // The address step loads the customer and pre-fills the form. We wait for the request made
    // AFTER the click: the page also makes identical ones on load, and those do not count.
    const customerRequest = this.page.waitForRequest(
      (request) => request.url().endsWith('/users/me') && request.method() === 'GET',
    );
    await this.page.getByTestId('proceed-2').click();
    await (await customerRequest).response();
  }

  async proceedAsGuest(guest: { email: string; name: string; lastName: string }) {
    await this.page.getByRole('tab', { name: 'Continue as Guest' }).click();
    await this.page.getByTestId('guest-email').fill(guest.email);
    await this.page.getByTestId('guest-first-name').fill(guest.name);
    await this.page.getByTestId('guest-last-name').fill(guest.lastName);
    await this.page.getByTestId('guest-submit').click();
    await this.page.getByTestId('proceed-2-guest').click();
  }

  // ---------- Step 3: address ----------

  async enterBillingAddress(
    address = { country: 'BR', postcode: '01310-100', houseNumber: '1578' },
  ) {
    await fillAddressByPostcode(this.page, address);
    await this.page.getByTestId('proceed-3').click();
  }

  // ---------- Step 4: payment ----------

  async fillPayment(method: PaymentMethod, data = paymentData(method)) {
    await this.page.getByTestId('payment-method').selectOption(method);
    for (const [field, value] of Object.entries(data)) {
      const element = this.page.getByTestId(field);
      if (field === 'monthly_installments') await element.selectOption(value);
      else await element.fill(value);
    }
    // Leaves the last field to trigger the form validation.
    await this.page.keyboard.press('Tab');
  }

  async checkPayment() {
    await expect(this.finishButton).toHaveText(/Check payment/);
    await this.finishButton.click();
  }

  /** Confirms the order and returns the invoice number. */
  async confirmOrder(): Promise<string> {
    await expect(this.paymentApproved).toHaveText('Payment was successful');
    await this.finishButton.click();
    await expect(this.confirmation).toContainText(/INV-\d+/);
    const text = await this.confirmation.innerText();
    return text.match(/INV-\d+/)![0];
  }
}
