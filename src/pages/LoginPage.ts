import { expect, type Locator, type Page } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByTestId('email');
    this.password = page.getByTestId('password');
    this.submitButton = page.getByTestId('login-submit');
    this.errorMessage = page.getByTestId('login-error');
  }

  async open() {
    await this.page.goto('/auth/login');
    await expect(this.submitButton).toBeVisible();
  }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submitButton.click();
  }

  /** Submits and waits for the API response: needed when attempts are made in a row. */
  async attemptLogin(email: string, password: string) {
    const response = this.page.waitForResponse(
      (r) => r.url().endsWith('/users/login') && r.request().method() === 'POST',
    );
    await this.login(email, password);
    await response;
  }

  async verifyFieldError(field: 'email' | 'password', message: string) {
    await expect(this.page.getByTestId(`${field}-error`)).toContainText(message);
  }

  async verifyLoginPage() {
    await expect(this.page).toHaveURL(/\/auth\/login/);
    await expect(this.submitButton).toBeVisible();
  }
}
