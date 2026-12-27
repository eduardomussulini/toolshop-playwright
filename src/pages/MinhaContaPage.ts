import { expect, type Locator, type Page } from '@playwright/test';

/** Área logada do cliente: visão geral, perfil, favoritos e faturas. */
export class MinhaContaPage {
  readonly titulo: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByTestId('page-title');
  }

  async acessar() {
    await this.page.goto('/account');
  }

  async validarMinhaConta() {
    await expect(this.page).toHaveURL(/\/account$/);
    await expect(this.titulo).toHaveText('My account');
  }

  // ---------- Perfil ----------

  async acessarPerfil() {
    await this.page.goto('/account/profile');
    await expect(this.page.getByTestId('first-name')).not.toHaveValue('');
  }

  async alterarNome(nome: string) {
    await this.page.getByTestId('first-name').fill(nome);
    await this.page.getByTestId('update-profile-submit').click();
    await expect(this.page.getByRole('alert')).toContainText(
      'Your profile is successfully updated!',
    );
  }

  // ---------- Favoritos ----------

  async acessarFavoritos() {
    await this.page.goto('/account/favorites');
    await expect(this.titulo).toHaveText('Favorites');
  }

  favorito(produto: string): Locator {
    return this.page
      .locator('[data-test^="favorite-"]')
      .filter({ has: this.page.getByText(produto, { exact: true }) });
  }

  async removerFavorito(produto: string) {
    await this.favorito(produto).getByTestId('delete').click();
  }

  // ---------- Faturas ----------

  async acessarFaturas() {
    await this.page.goto('/account/invoices');
    await expect(this.titulo).toHaveText('Invoices');
  }

  async abrirFatura(numero: string) {
    await this.page
      .getByRole('row')
      .filter({ hasText: numero })
      .getByRole('link', { name: 'Details' })
      .click();
  }

  async validarDetalhesDaFatura(numero: string, produto: string) {
    await expect(this.page.getByTestId('invoice-number')).toHaveValue(numero);
    await expect(this.page.getByRole('row').filter({ hasText: produto })).toBeVisible();
  }
}
