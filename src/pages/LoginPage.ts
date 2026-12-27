import { expect, type Locator, type Page } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly senha: Locator;
  readonly botaoLogin: Locator;
  readonly mensagemDeErro: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByTestId('email');
    this.senha = page.getByTestId('password');
    this.botaoLogin = page.getByTestId('login-submit');
    this.mensagemDeErro = page.getByTestId('login-error');
  }

  async acessar() {
    await this.page.goto('/auth/login');
    await expect(this.botaoLogin).toBeVisible();
  }

  async realizarLogin(email: string, senha: string) {
    await this.email.fill(email);
    await this.senha.fill(senha);
    await this.botaoLogin.click();
  }

  /** Envia e espera a resposta da API: necessário quando a tentativa é repetida em sequência. */
  async tentarLogin(email: string, senha: string) {
    const resposta = this.page.waitForResponse(
      (r) => r.url().endsWith('/users/login') && r.request().method() === 'POST',
    );
    await this.realizarLogin(email, senha);
    await resposta;
  }

  async validarErroNoCampo(campo: 'email' | 'password', mensagem: string) {
    await expect(this.page.getByTestId(`${campo}-error`)).toContainText(mensagem);
  }

  async validarPaginaLogin() {
    await expect(this.page).toHaveURL(/\/auth\/login/);
    await expect(this.botaoLogin).toBeVisible();
  }
}
