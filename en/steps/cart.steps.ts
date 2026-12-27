import { expect } from '../../src/fixtures';
import { calculateTotals } from '../../src/utils/prices';
import { Given, Then, When } from './bdd';

// The cart is built through the API and handed to the browser: fast, with no repeated clicks.
Given(
  'I have {int} eco-friendly and {int} regular unit(s) in the cart',
  async ({ api, scenario, useCart, checkoutPage }, ecoQty: number, regularQty: number) => {
    scenario.ecoProduct = await api.findEcoProduct();
    scenario.regularProduct = await api.findRegularProduct();
    const items = [
      { productId: scenario.ecoProduct.id, quantity: ecoQty },
      { productId: scenario.regularProduct.id, quantity: regularQty },
    ].filter((item) => item.quantity > 0);

    await useCart(await api.setUpCart(items), ecoQty + regularQty);
    await checkoutPage.open();
    await expect(checkoutPage.rows).toHaveCount(items.length);
  },
);

When(/^I add (\d+) units? to the cart$/, async ({ productPage, toast }, text: string) => {
  await productPage.increaseQuantity(Number(text) - 1);
  await productPage.addToCart.click();
  await toast.verifyMessage('Product added to shopping cart.');
});

When(
  'I change the eco-friendly product quantity to {int}',
  async ({ checkoutPage, scenario }, quantity: number) => {
    await checkoutPage.changeQuantity(scenario.ecoProduct!.name, quantity);
  },
);

When('I remove the eco-friendly product from the cart', async ({ checkoutPage, scenario }) => {
  await checkoutPage.removeProduct(scenario.ecoProduct!.name);
});

When('I enter the quantity {int}', async ({ productPage }, quantity: number) => {
  await productPage.quantity.fill(String(quantity));
});

Then('the quantity should be {int}', async ({ productPage }, quantity: number) => {
  await expect(productPage.quantity).toHaveValue(String(quantity));
});

Then('the menu should show {int} items in the cart', async ({ header }, quantity: number) => {
  await expect(header.cartQuantity).toHaveText(String(quantity));
});

Then(
  'the cart should show the product with {int} units',
  async ({ header, checkoutPage, scenario }, quantity: number) => {
    await header.cart.click();
    const row = checkoutPage.rowOf(scenario.product!.name);
    await expect(row.getByTestId('product-quantity')).toHaveValue(String(quantity));
  },
);

// The expected value comes from the business rule and the current price, not from a fixed number.
Then(
  'the cart total should match {int} eco-friendly and {int} regular unit(s)',
  async ({ checkoutPage, scenario }, ecoQty: number, regularQty: number) => {
    const { total } = calculateTotals([
      { price: scenario.ecoProduct!.price, quantity: ecoQty, ecoProduct: true },
      { price: scenario.regularProduct!.price, quantity: regularQty, ecoProduct: false },
    ]);
    await checkoutPage.verifyTotal(total);
  },
);

Then(
  /^the eco-friendly discount (should|should not) be displayed$/,
  async ({ checkoutPage }, text: string) => {
    await expect(checkoutPage.ecoDiscount).toBeVisible({ visible: text === 'should' });
  },
);

Then('the cart should be empty', async ({ checkoutPage }) => {
  await expect(checkoutPage.emptyCartMessage).toBeVisible();
});
