import { expect, type Locator, type Page } from '@playwright/test';

/** Temporary notices (toasts) shown in the corner of the screen. */
export class Toast {
  private readonly container: Locator;

  constructor(page: Page) {
    this.container = page.locator('#toast-container');
  }

  async verifyMessage(message: string) {
    await expect(this.container.getByText(message).first()).toBeVisible();
  }
}
