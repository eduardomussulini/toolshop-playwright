import { expect, test } from '../../src/fixtures';
import { usuarioSchema } from '../../src/schemas';

/*
 * Testes híbridos: a API prepara o cenário em milissegundos e a tela é usada só para
 * o que está sendo testado. Também vale o caminho inverso: agir na tela, conferir na API.
 */
test.describe('Testes híbridos (API + interface)', { tag: ['@regression', '@hibrido'] }, () => {
  test(
    'fatura criada pela API aparece na conta do cliente',
    { tag: '@smoke' },
    async ({ api, cliente, autenticar, minhaContaPage }) => {
      const produto = await api.produtoEcologico();
      const fatura = await api.prepararFatura(cliente.token, [
        { produtoId: produto.id, quantidade: 2 },
      ]);
      await autenticar(cliente.token);

      await minhaContaPage.acessarFaturas();
      await minhaContaPage.abrirFatura(fatura.invoice_number);

      await minhaContaPage.validarDetalhesDaFatura(fatura.invoice_number, produto.name);
    },
  );

  test('favorito criado pela API aparece na tela e a remoção chega à API', async ({
    api,
    cliente,
    autenticar,
    minhaContaPage,
  }) => {
    const produto = await api.produtoEcologico();
    expect((await api.favoritar(cliente.token, produto.id)).status()).toBe(201);
    await autenticar(cliente.token);

    await minhaContaPage.acessarFavoritos();
    await minhaContaPage.removerFavorito(produto.name);
    await expect(minhaContaPage.favorito(produto.name)).toHaveCount(0);

    expect(await (await api.listarFavoritos(cliente.token)).json()).toEqual([]);
  });

  test('nome alterado na tela é gravado no backend', async ({
    api,
    cliente,
    autenticar,
    minhaContaPage,
  }) => {
    await autenticar(cliente.token);

    await minhaContaPage.acessarPerfil();
    await minhaContaPage.alterarNome('Nome Alterado');

    const usuario = usuarioSchema.parse(await (await api.usuarioLogado(cliente.token)).json());
    expect(usuario.first_name).toBe('Nome Alterado');
  });

  test('preço da tela é o mesmo da API', async ({ api, produtoPage }) => {
    const produto = await api.produtoComum();

    await produtoPage.acessar(produto.id);

    await expect(produtoPage.nome).toContainText(produto.name);
    await expect(produtoPage.preco).toHaveText(produto.price.toFixed(2));
  });
});
