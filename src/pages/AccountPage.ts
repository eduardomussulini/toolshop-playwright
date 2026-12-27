import { expect, type Locator, type Page } from '@playwright/test';

/** Customer area: overview, profile, favorites and invoices. */
export class AccountPage {
  readonly title: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('page-title');
  }

  async open() {
    await this.page.goto('/account');
  }

  async verifyMyAccount() {
    await expect(this.page).toHaveURL(/\/account$/);
    await expect(this.title).toHaveText('My account');
  }

  // ---------- Profile ----------

  async openProfile() {
    await this.page.goto('/account/profile');
    await expect(this.page.getByTestId('first-name')).not.toHaveValue('');
  }

  async changeFirstName(name: string) {
    await this.page.getByTestId('first-name').fill(name);
    await this.page.getByTestId('update-profile-submit').click();
    await expect(this.page.getByRole('alert')).toContainText(
      'Your profile is successfully updated!',
    );
  }

  // ---------- Favorites ----------

  async openFavorites() {
    await this.page.goto('/account/favorites');
    await expect(this.title).toHaveText('Favorites');
  }

  favorite(product: string): Locator {
    return this.page
      .locator('[data-test^="favorite-"]')
      .filter({ has: this.page.getByText(product, { exact: true }) });
  }

  async removeFavorite(product: string) {
    await this.favorite(product).getByTestId('delete').click();
  }

  // ---------- Invoices ----------

  async openInvoices() {
    await this.page.goto('/account/invoices');
    await expect(this.title).toHaveText('Invoices');
  }

  async openInvoice(number: string) {
    await this.page
      .getByRole('row')
      .filter({ hasText: number })
      .getByRole('link', { name: 'Details' })
      .click();
  }

  async verifyInvoiceDetails(number: string, product: string) {
    await expect(this.page.getByTestId('invoice-number')).toHaveValue(number);
    await expect(this.page.getByRole('row').filter({ hasText: product })).toBeVisible();
  }
}
