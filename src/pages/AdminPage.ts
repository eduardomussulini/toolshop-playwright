import { expect, type Locator, type Page } from '@playwright/test';

export class AdminPage {
  readonly titulo: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByTestId('page-title');
  }

  async acessar() {
    await this.page.goto('/admin/dashboard');
  }

  async validarDashboard() {
    await expect(this.page).toHaveURL(/\/admin\/dashboard/);
    await expect(this.titulo).toHaveText('Sales over the years');
  }

  async abrirProdutos() {
    await this.page.getByTestId('nav-menu').click();
    await this.page.getByTestId('nav-admin-products').click();
    await expect(this.titulo).toHaveText('Products');
  }

  async buscarProduto(nome: string) {
    await this.page.getByTestId('product-search-query').fill(nome);
    await this.page.getByTestId('product-search-submit').click();
  }

  linhaDoProduto(nome: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByRole('cell', { name: nome, exact: true }) });
  }
}
