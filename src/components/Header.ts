import type { Locator, Page } from '@playwright/test';

const CATEGORIES = {
  'Hand Tools': 'nav-hand-tools',
  'Power Tools': 'nav-power-tools',
  Other: 'nav-other',
  Rentals: 'nav-rentals',
} as const;

export type Category = keyof typeof CATEGORIES;

/** Top menu, present on every page. */
export class Header {
  readonly signIn: Locator;
  readonly contact: Locator;
  readonly userMenu: Locator;
  readonly cart: Locator;
  readonly cartQuantity: Locator;
  readonly mobileMenuButton: Locator;

  constructor(private readonly page: Page) {
    this.signIn = page.getByTestId('nav-sign-in');
    this.contact = page.getByTestId('nav-contact');
    this.userMenu = page.getByTestId('nav-menu');
    this.cart = page.getByTestId('nav-cart');
    this.cartQuantity = page.getByTestId('cart-quantity');
    this.mobileMenuButton = page.getByRole('button', { name: 'Toggle navigation' });
  }

  async openCategory(category: Category) {
    await this.page.getByTestId('nav-categories').click();
    await this.page.getByTestId(CATEGORIES[category]).click();
  }

  async signOut() {
    await this.userMenu.click();
    await this.page.getByTestId('nav-sign-out').click();
  }

  async changeLanguage(code: string) {
    await this.page.getByTestId('language-select').click();
    await this.page.getByTestId(`lang-${code.toLowerCase()}`).click();
  }
}
