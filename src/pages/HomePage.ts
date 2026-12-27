import { expect, type Locator, type Page } from '@playwright/test';
import { toNumber } from '../utils/prices';

export class HomePage {
  /** Product cards. Each one is a link to /product/{id}. */
  readonly cards: Locator;
  readonly names: Locator;
  readonly noResults: Locator;
  readonly searchedTerm: Locator;
  readonly skeletons: Locator;

  constructor(private readonly page: Page) {
    this.cards = page.locator('a.card[href*="/product/"]');
    this.names = page.getByTestId('product-name');
    this.noResults = page.getByTestId('no-results');
    this.searchedTerm = page.getByTestId('search-term');
    this.skeletons = page.locator('.card.skeleton');
  }

  async open() {
    await this.page.goto('/');
  }

  async verifyProductsVisible() {
    await expect(this.cards.first()).toBeVisible();
  }

  async search(term: string) {
    await this.page.getByTestId('search-query').fill(term);
    await this.page.getByTestId('search-submit').click();
    await expect(this.searchedTerm).toHaveText(term);
    // The application itself signals that the search is over through this attribute.
    await expect(this.page.getByTestId('search_completed')).toBeAttached();
  }

  async clearSearch() {
    await this.page.getByTestId('search-reset').click();
    await expect(this.searchedTerm).toBeHidden();
  }

  async sortBy(option: string) {
    await this.page.getByTestId('sort').selectOption({ label: option });
    await expect(this.page.getByTestId('sorting_completed')).toBeAttached();
  }

  async filterBy(name: string) {
    await this.page.getByLabel(name, { exact: true }).check();
    await expect(this.page.getByTestId('filter_completed')).toBeAttached();
  }

  async filterEcoFriendly() {
    await this.page.getByTestId('eco-friendly-filter').check();
  }

  async verifyOnlyEcoFriendly() {
    const withoutBadge = this.cards.filter({ hasNot: this.page.getByTestId('eco-badge') });
    await expect(withoutBadge).toHaveCount(0);
    await expect(this.cards.first()).toBeVisible();
  }

  async readPrices(): Promise<number[]> {
    const texts = await this.page.getByTestId('product-price').allInnerTexts();
    return texts.map(toNumber);
  }

  async goToPage(number: number) {
    await this.page.getByRole('button', { name: `Page-${number}`, exact: true }).click();
    await expect(this.page.locator('.page-item.active')).toHaveText(String(number));
  }

  cardOf(name: string): Locator {
    return this.cards.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async openFirstProduct() {
    await this.names.first().click();
  }
}
