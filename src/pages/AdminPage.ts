import { expect, type Locator, type Page } from '@playwright/test';

export class AdminPage {
  readonly title: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('page-title');
  }

  async open() {
    await this.page.goto('/admin/dashboard');
  }

  async verifyDashboard() {
    await expect(this.page).toHaveURL(/\/admin\/dashboard/);
    await expect(this.title).toHaveText('Sales over the years');
  }

  async openProducts() {
    await this.page.getByTestId('nav-menu').click();
    await this.page.getByTestId('nav-admin-products').click();
    await expect(this.title).toHaveText('Products');
  }

  async searchProduct(name: string) {
    await this.page.getByTestId('product-search-query').fill(name);
    await this.page.getByTestId('product-search-submit').click();
  }

  productRow(name: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByRole('cell', { name, exact: true }) });
  }
}
