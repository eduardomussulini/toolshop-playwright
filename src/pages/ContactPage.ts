import { expect, type Page } from '@playwright/test';

export interface ContactMessage {
  name?: string;
  lastName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export class ContactPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/contact');
    await expect(this.page.getByTestId('contact-submit')).toBeVisible();
  }

  async fillForm(data: ContactMessage) {
    if (data.name) await this.page.getByTestId('first-name').fill(data.name);
    if (data.lastName) await this.page.getByTestId('last-name').fill(data.lastName);
    if (data.email) await this.page.getByTestId('email').fill(data.email);
    if (data.subject) {
      await this.page.getByTestId('subject').selectOption({ label: data.subject });
    }
    if (data.message) await this.page.getByTestId('message').fill(data.message);
  }

  /** The file is created in memory, so no attachments are kept in the repository. */
  async attach(name: string, mimeType: string, content = '') {
    await this.page
      .getByTestId('attachment')
      .setInputFiles({ name, mimeType, buffer: Buffer.from(content) });
  }

  async submit() {
    await this.page.getByTestId('contact-submit').click();
  }

  async verifyConfirmation() {
    await expect(this.page.getByRole('alert')).toContainText('Thanks for your message!');
  }

  async verifyFieldError(field: string, message: string) {
    await expect(this.page.getByTestId(`${field}-error`)).toContainText(message);
  }
}
