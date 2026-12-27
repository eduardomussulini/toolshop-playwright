import { gerarEmail } from '../../src/data/usuarios';
import { expect, test } from '../../src/fixtures';
import { paginaDe, produtoFicticio, simular } from '../../src/utils/mocks';

/*
 * Com page.route respondemos no lugar do backend. Serve para situações difíceis de
 * provocar de verdade: servidor fora do ar, resposta lenta, pagamento recusado.
 */
test.describe('Interface com backend simulado', { tag: ['@regression', '@mock'] }, () => {
  test('catálogo vazio mostra aviso', async ({ page, homePage }) => {
    await simular(page, '/products', { json: paginaDe([]) });

    await homePage.acessar();

    await expect(homePage.semResultados).toBeVisible();
  });

  test('enquanto a API não responde, a tela mostra o carregamento', async ({ page, homePage }) => {
    let liberar = () => {};
    const atraso = new Promise<void>((resolve) => (liberar = resolve));
    await simular(page, '/products', { json: paginaDe([produtoFicticio()]), atraso });

    await homePage.acessar();
    await expect(homePage.esqueletos.first()).toBeVisible();

    liberar();
    await expect(homePage.cartaoDe('Martelo de Teste')).toBeVisible();
    await expect(homePage.esqueletos).toHaveCount(0);
  });

  test('erro 500 na busca não quebra a página', async ({ page, homePage }) => {
    await homePage.acessar();
    await homePage.validarVitrine();
    await simular(page, '/products/search', { status: 500, json: { message: 'Erro' } });

    await homePage.buscar('Hammer');

    await expect(homePage.semResultados).toBeVisible();
  });

  test('produto sem estoque não pode ser comprado', async ({ page, produtoPage }) => {
    const produto = produtoFicticio({ in_stock: false });
    await simular(page, `/products/${produto.id}`, { json: produto });
    await simular(page, `/products/${produto.id}/related`, { json: [] });

    await produtoPage.acessar(produto.id);

    await expect(produtoPage.foraDeEstoque).toHaveText('Out of stock');
    await expect(produtoPage.adicionarAoCarrinho).toBeDisabled();
  });

  test('pagamento recusado pela operadora mostra o motivo', async ({
    page,
    api,
    usarCarrinho,
    checkoutPage,
  }) => {
    const produto = await api.produtoEcologico();
    await usarCarrinho(await api.prepararCarrinho([{ produtoId: produto.id, quantidade: 1 }]), 1);
    await simular(page, '/payment/check', { status: 422, json: { error: 'Card declined' } });

    await checkoutPage.acessar();
    await checkoutPage.avancarDoCarrinho();
    await checkoutPage.seguirComoConvidado({
      email: gerarEmail(),
      nome: 'Ana',
      sobrenome: 'Teste',
    });
    await checkoutPage.informarEndereco();
    await checkoutPage.preencherPagamento('credit-card');
    await checkoutPage.validarPagamento();

    await expect(checkoutPage.pagamentoRecusado).toHaveText('Card declined');
    await expect(checkoutPage.confirmacao).toBeHidden();
  });
});
