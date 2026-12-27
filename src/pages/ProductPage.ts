import { expect, type Locator, type Page } from '@playwright/test';

export class ProductPage {
  readonly name: Locator;
  readonly price: Locator;
  readonly quantity: Locator;
  readonly addToCart: Locator;
  readonly outOfStock: Locator;
  readonly brand: Locator;
  readonly category: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByRole('heading', { level: 1 });
    this.price = page.getByTestId('unit-price');
    this.quantity = page.getByTestId('quantity');
    this.addToCart = page.getByTestId('add-to-cart');
    this.outOfStock = page.getByTestId('out-of-stock');
    this.brand = page.getByLabel('brand', { exact: true });
    this.category = page.getByLabel('category', { exact: true });
  }

  async open(productId: string) {
    await this.page.goto(`/product/${productId}`);
    await expect(this.addToCart).toBeVisible();
  }

  async increaseQuantity(times: number) {
    for (let i = 0; i < times; i++) await this.page.getByTestId('increase-quantity').click();
  }

  async decreaseQuantity() {
    await this.page.getByTestId('decrease-quantity').click();
  }

  async addToFavorites() {
    await this.page.getByTestId('add-to-favorites').click();
  }
}
