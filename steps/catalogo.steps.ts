import { expect } from '../src/fixtures';
import { Given, Then, When } from './bdd';

Given('que estou na página inicial', async ({ homePage }) => {
  await homePage.acessar();
  await homePage.validarVitrine();
});

When('busco por {string}', async ({ homePage }, termo: string) => {
  await homePage.buscar(termo);
});

When('limpo a busca', async ({ homePage }) => {
  await homePage.limparBusca();
});

When('ordeno os produtos por {string}', async ({ homePage }, opcao: string) => {
  await homePage.ordenarPor(opcao);
});

When('filtro os produtos por {string}', async ({ homePage }, nome: string) => {
  await homePage.filtrarPor(nome);
});

When('filtro somente produtos ecológicos', async ({ homePage }) => {
  await homePage.filtrarEcologicos();
});

When('abro o primeiro produto', async ({ homePage }) => {
  await homePage.abrirPrimeiroProduto();
});

When('vou para a página {int} do catálogo', async ({ homePage, contexto }, numero: number) => {
  contexto.nomesDaPrimeiraPagina = await homePage.nomes.allInnerTexts();
  await homePage.irParaPagina(numero);
});

Then(
  'todos os produtos exibidos devem conter {string} no nome',
  async ({ homePage }, termo: string) => {
    const nomes = await homePage.nomes.allInnerTexts();
    // Sem esta linha, uma lista vazia passaria no teste sem conferir nada.
    expect(nomes.length).toBeGreaterThan(0);
    for (const nome of nomes) expect(nome.toLowerCase()).toContain(termo.toLowerCase());
  },
);

Then('devo ver o aviso de que nenhum produto foi encontrado', async ({ homePage }) => {
  await expect(homePage.semResultados).toHaveText('There are no products found.');
  await expect(homePage.cartoes).toHaveCount(0);
});

Then('devo ver a vitrine de produtos', async ({ homePage }) => {
  await homePage.validarVitrine();
});

Then('os preços devem estar em ordem {string}', async ({ homePage }, ordem: string) => {
  const precos = await homePage.lerPrecos();
  const esperado = precos.toSorted((a, b) => (ordem === 'crescente' ? a - b : b - a));
  expect(precos.length).toBeGreaterThan(1);
  expect(precos).toEqual(esperado);
});

Then('o produto deve ser da marca {string}', async ({ produtoPage }, marca: string) => {
  await expect(produtoPage.marca).toHaveText(marca);
});

Then('o produto deve ser da categoria {string}', async ({ produtoPage }, categoria: string) => {
  await expect(produtoPage.categoria).toHaveText(categoria);
});

Then('todos os produtos exibidos devem ter o selo ecológico', async ({ homePage }) => {
  await homePage.validarSomenteEcologicos();
});

Then('devo ver produtos diferentes dos da primeira página', async ({ homePage, contexto }) => {
  await expect
    .poll(() => homePage.nomes.allInnerTexts())
    .not.toEqual(contexto.nomesDaPrimeiraPagina);
  await homePage.validarVitrine();
});
