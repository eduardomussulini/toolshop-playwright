import { expect } from '../src/fixtures';
import { calcularTotais } from '../src/utils/precos';
import { Given, Then, When } from './bdd';

// O carrinho é montado pela API e "entregue" ao navegador: rápido e sem repetir cliques.
Given(
  'que tenho {int} unidade ecológica e {int} comum no carrinho',
  async ({ api, contexto, usarCarrinho, checkoutPage }, eco: number, comum: number) => {
    contexto.ecologico = await api.produtoEcologico();
    contexto.comum = await api.produtoComum();
    const itens = [
      { produtoId: contexto.ecologico.id, quantidade: eco },
      { produtoId: contexto.comum.id, quantidade: comum },
    ].filter((item) => item.quantidade > 0);

    await usarCarrinho(await api.prepararCarrinho(itens), eco + comum);
    await checkoutPage.acessar();
    await expect(checkoutPage.linhas).toHaveCount(itens.length);
  },
);

When(
  /^adiciono (\d+) unidades? ao carrinho$/,
  async ({ produtoPage, notificacao }, texto: string) => {
    await produtoPage.aumentarQuantidade(Number(texto) - 1);
    await produtoPage.adicionarAoCarrinho.click();
    await notificacao.validarMensagem('Product added to shopping cart.');
  },
);

When(
  'altero a quantidade do produto ecológico para {int}',
  async ({ checkoutPage, contexto }, quantidade: number) => {
    await checkoutPage.alterarQuantidade(contexto.ecologico!.name, quantidade);
  },
);

When('removo o produto ecológico do carrinho', async ({ checkoutPage, contexto }) => {
  await checkoutPage.removerProduto(contexto.ecologico!.name);
});

When('informo a quantidade {int}', async ({ produtoPage }, quantidade: number) => {
  await produtoPage.quantidade.fill(String(quantidade));
});

Then('a quantidade deve ficar em {int}', async ({ produtoPage }, quantidade: number) => {
  await expect(produtoPage.quantidade).toHaveValue(String(quantidade));
});

Then('o menu deve indicar {int} itens no carrinho', async ({ cabecalho }, quantidade: number) => {
  await expect(cabecalho.quantidadeNoCarrinho).toHaveText(String(quantidade));
});

Then(
  'o carrinho deve mostrar o produto com {int} unidades',
  async ({ cabecalho, checkoutPage, contexto }, quantidade: number) => {
    await cabecalho.carrinho.click();
    const linha = checkoutPage.linhaDe(contexto.produto!.name);
    await expect(linha.getByTestId('product-quantity')).toHaveValue(String(quantidade));
  },
);

// O valor esperado sai da regra de negócio e do preço atual, e não de um número fixo.
Then(
  'o total do carrinho deve corresponder a {int} unidades ecológicas e {int} comum',
  async ({ checkoutPage, contexto }, eco: number, comum: number) => {
    const { total } = calcularTotais([
      { preco: contexto.ecologico!.price, quantidade: eco, ecologico: true },
      { preco: contexto.comum!.price, quantidade: comum, ecologico: false },
    ]);
    await checkoutPage.validarTotal(total);
  },
);

Then(/^o desconto ecológico (deve|não deve) aparecer$/, async ({ checkoutPage }, texto: string) => {
  await expect(checkoutPage.descontoEcologico).toBeVisible({ visible: texto === 'deve' });
});

Then('o carrinho deve estar vazio', async ({ checkoutPage }) => {
  await expect(checkoutPage.carrinhoVazio).toBeVisible();
});
