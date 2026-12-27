import type { Locator, Page } from '@playwright/test';

const CATEGORIAS = {
  'Hand Tools': 'nav-hand-tools',
  'Power Tools': 'nav-power-tools',
  Other: 'nav-other',
  Rentals: 'nav-rentals',
} as const;

export type Categoria = keyof typeof CATEGORIAS;

/** Menu superior, presente em todas as páginas. */
export class Cabecalho {
  readonly entrar: Locator;
  readonly contato: Locator;
  readonly menuDoUsuario: Locator;
  readonly carrinho: Locator;
  readonly quantidadeNoCarrinho: Locator;
  readonly botaoMenuMobile: Locator;

  constructor(private readonly page: Page) {
    this.entrar = page.getByTestId('nav-sign-in');
    this.contato = page.getByTestId('nav-contact');
    this.menuDoUsuario = page.getByTestId('nav-menu');
    this.carrinho = page.getByTestId('nav-cart');
    this.quantidadeNoCarrinho = page.getByTestId('cart-quantity');
    this.botaoMenuMobile = page.getByRole('button', { name: 'Toggle navigation' });
  }

  async abrirCategoria(categoria: Categoria) {
    await this.page.getByTestId('nav-categories').click();
    await this.page.getByTestId(CATEGORIAS[categoria]).click();
  }

  async sair() {
    await this.menuDoUsuario.click();
    await this.page.getByTestId('nav-sign-out').click();
  }

  async trocarIdioma(codigo: string) {
    await this.page.getByTestId('language-select').click();
    await this.page.getByTestId(`lang-${codigo.toLowerCase()}`).click();
  }
}
