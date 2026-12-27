import { expect } from '../../src/fixtures';
import { calculateTotals } from '../../src/utils/prices';
import { Given, Then, When } from './bdd';

// O carrinho é montado pela API e "entregue" ao navegador: rápido e sem repetir cliques.
Given(
  'que tenho {int} unidade ecológica e {int} comum no carrinho',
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

When(/^adiciono (\d+) unidades? ao carrinho$/, async ({ productPage, toast }, text: string) => {
  await productPage.increaseQuantity(Number(text) - 1);
  await productPage.addToCart.click();
  await toast.verifyMessage('Product added to shopping cart.');
});

When(
  'altero a quantidade do produto ecológico para {int}',
  async ({ checkoutPage, scenario }, quantity: number) => {
    await checkoutPage.changeQuantity(scenario.ecoProduct!.name, quantity);
  },
);

When('removo o produto ecológico do carrinho', async ({ checkoutPage, scenario }) => {
  await checkoutPage.removeProduct(scenario.ecoProduct!.name);
});

When('informo a quantidade {int}', async ({ productPage }, quantity: number) => {
  await productPage.quantity.fill(String(quantity));
});

Then('a quantidade deve ficar em {int}', async ({ productPage }, quantity: number) => {
  await expect(productPage.quantity).toHaveValue(String(quantity));
});

Then('o menu deve indicar {int} itens no carrinho', async ({ header }, quantity: number) => {
  await expect(header.cartQuantity).toHaveText(String(quantity));
});

Then(
  'o carrinho deve mostrar o produto com {int} unidades',
  async ({ header, checkoutPage, scenario }, quantity: number) => {
    await header.cart.click();
    const row = checkoutPage.rowOf(scenario.product!.name);
    await expect(row.getByTestId('product-quantity')).toHaveValue(String(quantity));
  },
);

// O valor esperado sai da regra de negócio e do preço atual, e não de um número fixo.
Then(
  'o total do carrinho deve corresponder a {int} unidades ecológicas e {int} comum',
  async ({ checkoutPage, scenario }, ecoQty: number, regularQty: number) => {
    const { total } = calculateTotals([
      { price: scenario.ecoProduct!.price, quantity: ecoQty, ecoProduct: true },
      { price: scenario.regularProduct!.price, quantity: regularQty, ecoProduct: false },
    ]);
    await checkoutPage.verifyTotal(total);
  },
);

Then(/^o desconto ecológico (deve|não deve) aparecer$/, async ({ checkoutPage }, text: string) => {
  await expect(checkoutPage.ecoDiscount).toBeVisible({ visible: text === 'deve' });
});

Then('o carrinho deve estar vazio', async ({ checkoutPage }) => {
  await expect(checkoutPage.emptyCartMessage).toBeVisible();
});
