import { expect, type Locator, type Page } from '@playwright/test';

/** Avisos temporários (toasts) que aparecem no canto da tela. */
export class Notificacao {
  private readonly container: Locator;

  constructor(page: Page) {
    this.container = page.locator('#toast-container');
  }

  async validarMensagem(mensagem: string) {
    await expect(this.container.getByText(mensagem).first()).toBeVisible();
  }
}
