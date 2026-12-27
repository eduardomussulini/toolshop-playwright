import { dadosDePagamento, type MetodoDePagamento } from '../../src/data/pagamentos';
import { expect, test } from '../../src/fixtures';
import { carrinhoSchema, faturaSchema, favoritoSchema } from '../../src/schemas';
import { calcularTotais } from '../../src/utils/precos';

test.describe('API - Carrinho', { tag: '@regression' }, () => {
  test('adicionar, alterar e remover itens', { tag: '@smoke' }, async ({ api }) => {
    const produto = await api.produtoEcologico();
    const id = await api.prepararCarrinho();
    const lerItens = async () =>
      carrinhoSchema.parse(await (await api.obterCarrinho(id)).json()).cart_items;

    expect((await api.adicionarItem(id, produto.id, 2)).status()).toBe(200);
    expect(await lerItens()).toMatchObject([{ product_id: produto.id, quantity: 2 }]);

    // Adicionar de novo soma na mesma linha, em vez de duplicar o produto.
    await api.adicionarItem(id, produto.id, 1);
    expect(await lerItens()).toMatchObject([{ product_id: produto.id, quantity: 3 }]);

    expect((await api.alterarQuantidade(id, produto.id, 5)).status()).toBe(200);
    expect(await lerItens()).toMatchObject([{ product_id: produto.id, quantity: 5 }]);

    expect((await api.removerItem(id, produto.id)).status()).toBe(204);
    expect(await lerItens()).toEqual([]);
  });

  // Análise de valor limite: 1 e 99 são aceitos, 0 e 100 não.
  for (const { quantidade, status } of [
    { quantidade: 0, status: 422 },
    { quantidade: 1, status: 200 },
    { quantidade: 99, status: 200 },
    { quantidade: 100, status: 422 },
  ]) {
    test(`adicionar ${quantidade} unidade(s) devolve ${status}`, async ({ api }) => {
      const produto = await api.produtoEcologico();
      const id = await api.prepararCarrinho();

      expect((await api.adicionarItem(id, produto.id, quantidade)).status()).toBe(status);
    });
  }

  test('carrinho excluído devolve 404 na consulta', async ({ api }) => {
    const id = await api.prepararCarrinho();

    expect((await api.excluirCarrinho(id)).status()).toBe(204);
    expect((await api.obterCarrinho(id)).status()).toBe(404);
  });
});

test.describe('API - Pagamento', { tag: '@regression' }, () => {
  const metodos: MetodoDePagamento[] = [
    'bank-transfer',
    'cash-on-delivery',
    'credit-card',
    'buy-now-pay-later',
    'gift-card',
  ];

  for (const metodo of metodos) {
    test(`pagamento válido com ${metodo}`, async ({ api }) => {
      const resposta = await api.validarPagamento(metodo);

      expect(resposta.status()).toBe(200);
      expect(await resposta.json()).toEqual({ message: 'Payment was successful' });
    });
  }

  const cartoesInvalidos: { caso: string; alteracao: Record<string, string> }[] = [
    { caso: 'número sem hifens', alteracao: { credit_card_number: '0000000000000000' } },
    { caso: 'cartão vencido', alteracao: { expiration_date: '01/2020' } },
    { caso: 'CVV com 2 dígitos', alteracao: { cvv: '12' } },
    { caso: 'nome com números', alteracao: { card_holder_name: 'Ana 123' } },
  ];

  for (const { caso, alteracao } of cartoesInvalidos) {
    test(`cartão recusado: ${caso}`, async ({ api }) => {
      const detalhes = { ...dadosDePagamento('credit-card'), ...alteracao };

      expect((await api.validarPagamento('credit-card', detalhes)).status()).toBe(422);
    });
  }
});

test.describe('API - Faturas', { tag: '@regression' }, () => {
  test(
    'fatura calcula subtotal, desconto ecológico e total',
    { tag: '@smoke' },
    async ({ api, cliente }) => {
      const produto = await api.produtoEcologico();
      const carrinhoId = await api.prepararCarrinho([{ produtoId: produto.id, quantidade: 3 }]);

      const resposta = await api.criarFatura(cliente.token, api.corpoDaFatura(carrinhoId));

      expect(resposta.status()).toBe(201);
      const fatura = faturaSchema.parse(await resposta.json());
      const esperado = calcularTotais([{ preco: produto.price, quantidade: 3, ecologico: true }]);
      expect(fatura.subtotal).toBeCloseTo(esperado.subtotal, 1);
      expect(fatura.total).toBeCloseTo(esperado.total, 1);
    },
  );

  test('visitante não cria nem lista faturas (401)', async ({ api }) => {
    const carrinhoId = await api.prepararCarrinho();

    const criacao = await api.criarFatura(undefined, api.corpoDaFatura(carrinhoId));

    expect(criacao.status()).toBe(401);
    expect((await api.listarFaturas()).status()).toBe(401);
  });

  // Falha clássica de segurança (IDOR): trocar o id na URL e ver dados de outra pessoa.
  test('cliente não enxerga a fatura de outro cliente', async ({ api, criarCliente }) => {
    const [dono, curioso] = [await criarCliente(), await criarCliente()];
    const produto = await api.produtoEcologico();
    const fatura = await api.prepararFatura(dono.token, [{ produtoId: produto.id, quantidade: 1 }]);

    expect((await api.obterFatura(dono.token, fatura.id)).status()).toBe(200);
    expect((await api.obterFatura(curioso.token, fatura.id)).status()).toBe(404);
    expect(await api.faturasDoCliente(curioso.token)).toEqual([]);
  });
});

test.describe('API - Favoritos e contato', { tag: '@regression' }, () => {
  test('favoritar, impedir repetição e excluir', async ({ api, cliente }) => {
    const produto = await api.produtoEcologico();

    const criacao = await api.favoritar(cliente.token, produto.id);
    expect(criacao.status()).toBe(201);
    const favorito = favoritoSchema.parse(await criacao.json());

    expect((await api.favoritar(cliente.token, produto.id)).status()).toBe(409);
    expect((await api.excluirFavorito(cliente.token, favorito.id)).status()).toBe(204);
    expect(await (await api.listarFavoritos(cliente.token)).json()).toEqual([]);
  });

  test('visitante recebe 401 nos favoritos', async ({ api }) => {
    expect((await api.listarFavoritos()).status()).toBe(401);
  });

  test('mensagem de contato é registrada com status NEW', async ({ api }) => {
    const mensagem = {
      name: 'Ana Teste',
      email: 'ana@example.com',
      subject: 'warranty',
      message: 'Mensagem criada por um teste automatizado de API.',
    };

    const resposta = await api.enviarMensagem(mensagem);

    expect(resposta.status()).toBe(200);
    expect(await resposta.json()).toMatchObject({ subject: 'warranty', status: 'NEW' });
  });
});
