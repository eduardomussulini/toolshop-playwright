import { expect } from '../../src/fixtures';
import { Given, Then, When } from './bdd';

Given('que estou na página inicial', async ({ homePage }) => {
  await homePage.open();
  await homePage.verifyProductsVisible();
});

When('busco por {string}', async ({ homePage }, term: string) => {
  await homePage.search(term);
});

When('limpo a busca', async ({ homePage }) => {
  await homePage.clearSearch();
});

When('ordeno os produtos por {string}', async ({ homePage }, option: string) => {
  await homePage.sortBy(option);
});

When('filtro os produtos por {string}', async ({ homePage }, name: string) => {
  await homePage.filterBy(name);
});

When('filtro somente produtos ecológicos', async ({ homePage }) => {
  await homePage.filterEcoFriendly();
});

When('abro o primeiro produto', async ({ homePage }) => {
  await homePage.openFirstProduct();
});

When('vou para a página {int} do catálogo', async ({ homePage, scenario }, number: number) => {
  scenario.firstPageNames = await homePage.names.allInnerTexts();
  await homePage.goToPage(number);
});

Then(
  'todos os produtos exibidos devem conter {string} no nome',
  async ({ homePage }, term: string) => {
    const names = await homePage.names.allInnerTexts();
    // Sem esta linha, uma lista vazia passaria no teste sem conferir nada.
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(name.toLowerCase()).toContain(term.toLowerCase());
  },
);

Then('devo ver o aviso de que nenhum produto foi encontrado', async ({ homePage }) => {
  await expect(homePage.noResults).toHaveText('There are no products found.');
  await expect(homePage.cards).toHaveCount(0);
});

Then('devo ver a vitrine de produtos', async ({ homePage }) => {
  await homePage.verifyProductsVisible();
});

Then('os preços devem estar em ordem {string}', async ({ homePage }, order: string) => {
  const prices = await homePage.readPrices();
  const expected = prices.toSorted((a, b) => (order === 'crescente' ? a - b : b - a));
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual(expected);
});

Then('o produto deve ser da marca {string}', async ({ productPage }, brand: string) => {
  await expect(productPage.brand).toHaveText(brand);
});

Then('o produto deve ser da categoria {string}', async ({ productPage }, category: string) => {
  await expect(productPage.category).toHaveText(category);
});

Then('todos os produtos exibidos devem ter o selo ecológico', async ({ homePage }) => {
  await homePage.verifyOnlyEcoFriendly();
});

Then('devo ver produtos diferentes dos da primeira página', async ({ homePage, scenario }) => {
  await expect.poll(() => homePage.names.allInnerTexts()).not.toEqual(scenario.firstPageNames);
  await homePage.verifyProductsVisible();
});
