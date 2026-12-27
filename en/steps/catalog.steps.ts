import { expect } from '../../src/fixtures';
import { Given, Then, When } from './bdd';

Given('I am on the home page', async ({ homePage }) => {
  await homePage.open();
  await homePage.verifyProductsVisible();
});

When('I search for {string}', async ({ homePage }, term: string) => {
  await homePage.search(term);
});

When('I clear the search', async ({ homePage }) => {
  await homePage.clearSearch();
});

When('I sort the products by {string}', async ({ homePage }, option: string) => {
  await homePage.sortBy(option);
});

When('I filter the products by {string}', async ({ homePage }, name: string) => {
  await homePage.filterBy(name);
});

When('I filter eco-friendly products only', async ({ homePage }) => {
  await homePage.filterEcoFriendly();
});

When('I open the first product', async ({ homePage }) => {
  await homePage.openFirstProduct();
});

When('I go to page {int} of the catalog', async ({ homePage, scenario }, number: number) => {
  scenario.firstPageNames = await homePage.names.allInnerTexts();
  await homePage.goToPage(number);
});

Then(
  'every product displayed should have {string} in its name',
  async ({ homePage }, term: string) => {
    const names = await homePage.names.allInnerTexts();
    // Without this line, an empty list would pass the test without checking anything.
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(name.toLowerCase()).toContain(term.toLowerCase());
  },
);

Then('I should see the notice that no products were found', async ({ homePage }) => {
  await expect(homePage.noResults).toHaveText('There are no products found.');
  await expect(homePage.cards).toHaveCount(0);
});

Then('I should see the product listing', async ({ homePage }) => {
  await homePage.verifyProductsVisible();
});

Then('the prices should be in {string} order', async ({ homePage }, order: string) => {
  const prices = await homePage.readPrices();
  const expected = prices.toSorted((a, b) => (order === 'ascending' ? a - b : b - a));
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual(expected);
});

Then('the product brand should be {string}', async ({ productPage }, brand: string) => {
  await expect(productPage.brand).toHaveText(brand);
});

Then('the product category should be {string}', async ({ productPage }, category: string) => {
  await expect(productPage.category).toHaveText(category);
});

Then('every product displayed should have the eco-friendly badge', async ({ homePage }) => {
  await homePage.verifyOnlyEcoFriendly();
});

Then(
  'I should see products different from those on the first page',
  async ({ homePage, scenario }) => {
    await expect.poll(() => homePage.names.allInnerTexts()).not.toEqual(scenario.firstPageNames);
    await homePage.verifyProductsVisible();
  },
);
