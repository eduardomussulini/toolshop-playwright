import { faker } from '@faker-js/faker';
import { expect, test } from '../../src/fixtures';
import { marcaSchema, paginaDeProdutosSchema, produtoSchema } from '../../src/schemas';

test.describe('API - Produtos', { tag: '@regression' }, () => {
  test('listagem segue o contrato e a paginação de 9 itens', { tag: '@smoke' }, async ({ api }) => {
    const resposta = await api.listarProdutos({ page: 1 });

    expect(resposta.status()).toBe(200);
    expect(resposta.headers()['content-type']).toContain('application/json');
    const pagina = paginaDeProdutosSchema.parse(await resposta.json());
    expect(pagina.per_page).toBe(9);
    expect(pagina.data.length).toBeLessThanOrEqual(9);
    expect(pagina.total).toBeGreaterThan(0);
  });

  test('páginas diferentes não repetem produtos', async ({ api }) => {
    const ler = async (page: number) => {
      const resposta = await api.listarProdutos({ page, sort: 'name,asc' });
      return paginaDeProdutosSchema.parse(await resposta.json()).data.map((p) => p.id);
    };
    const [primeira, segunda] = [await ler(1), await ler(2)];

    expect(segunda.length).toBeGreaterThan(0);
    expect(primeira.filter((id) => segunda.includes(id))).toEqual([]);
  });

  test('filtro de preço respeita a faixa pedida', async ({ api }) => {
    const resposta = await api.listarProdutos({ between: 'price,10,20' });
    const { data } = paginaDeProdutosSchema.parse(await resposta.json());

    expect(data.length).toBeGreaterThan(0);
    for (const produto of data) {
      expect(produto.price, produto.name).toBeGreaterThanOrEqual(10);
      expect(produto.price, produto.name).toBeLessThanOrEqual(20);
    }
  });

  test('ordenação por preço decrescente', async ({ api }) => {
    const resposta = await api.listarProdutos({ sort: 'price,desc' });
    const { data } = paginaDeProdutosSchema.parse(await resposta.json());
    const precos = data.map((p) => p.price);

    expect(precos.length).toBeGreaterThan(1);
    expect(precos).toEqual(precos.toSorted((a, b) => b - a));
  });

  test('busca devolve só produtos com o termo no nome', async ({ api }) => {
    const resposta = await api.buscarProdutos('pliers');
    const { data } = paginaDeProdutosSchema.parse(await resposta.json());

    expect(data.length).toBeGreaterThan(0);
    for (const produto of data) expect(produto.name.toLowerCase()).toContain('pliers');
  });

  for (const termo of ['naoexisteesseproduto', '@#$%']) {
    test(`busca por "${termo}" devolve lista vazia, e não erro`, async ({ api }) => {
      const resposta = await api.buscarProdutos(termo);

      expect(resposta.status()).toBe(200);
      expect((await resposta.json()).data).toEqual([]);
    });
  }

  test('detalhe do produto bate com a listagem', async ({ api }) => {
    const produto = await api.produtoEcologico();

    const resposta = await api.obterProduto(produto.id);

    expect(resposta.status()).toBe(200);
    const detalhe = produtoSchema.parse(await resposta.json());
    expect(detalhe).toMatchObject({ id: produto.id, name: produto.name, price: produto.price });
  });

  test('produtos relacionados são da mesma categoria e não incluem o próprio', async ({ api }) => {
    const produto = await api.produtoEcologico();

    const relacionados = (await (await api.produtosRelacionados(produto.id)).json()) as {
      id: string;
      category: { id: string };
    }[];

    expect(relacionados.map((r) => r.id)).not.toContain(produto.id);
    for (const r of relacionados) expect(r.category.id).toBe(produto.category.id);
  });

  test('produto inexistente devolve 404', async ({ api }) => {
    const resposta = await api.obterProduto('id-que-nao-existe');

    expect(resposta.status()).toBe(404);
    expect(await resposta.json()).toEqual({ message: 'Requested item not found' });
  });
});

test.describe('API - Marcas (CRUD e permissões)', { tag: '@regression' }, () => {
  const novaMarca = () => {
    const codigo = faker.string.alphanumeric(10).toLowerCase();
    return { name: `QA Marca ${codigo}`, slug: `qa-marca-${codigo}` };
  };

  test(
    'ciclo completo: criar, consultar, alterar e excluir',
    { tag: '@smoke' },
    async ({ api, tokenAdmin }) => {
      const dados = novaMarca();
      const alterada = { name: `${dados.name} v2`, slug: `${dados.slug}-v2` };

      const criacao = await api.criarMarca(dados);
      expect(criacao.status()).toBe(201);
      const marca = marcaSchema.parse(await criacao.json());
      expect(marca).toMatchObject(dados);

      expect((await api.atualizarMarca(marca.id, alterada)).status()).toBe(200);
      expect(await (await api.obterMarca(marca.id)).json()).toMatchObject(alterada);

      expect((await api.excluirMarca(marca.id, tokenAdmin)).status()).toBe(204);
      expect((await api.obterMarca(marca.id)).status()).toBe(404);
    },
  );

  test('slug repetido devolve 409 e slug inválido devolve 422', async ({ api, tokenAdmin }) => {
    const dados = novaMarca();
    const marca = await api.prepararMarca(dados);

    const repetida = await api.criarMarca(dados);
    const invalida = await api.criarMarca({ name: 'QA Marca', slug: 'com espaço' });
    await api.excluirMarca(marca.id, tokenAdmin);

    expect(repetida.status()).toBe(409);
    expect(invalida.status()).toBe(422);
  });

  test('só o administrador exclui: visitante recebe 401 e cliente 403', async ({
    api,
    cliente,
    tokenAdmin,
  }) => {
    const marca = await api.prepararMarca(novaMarca());

    const visitante = await api.excluirMarca(marca.id);
    const comum = await api.excluirMarca(marca.id, cliente.token);
    const admin = await api.excluirMarca(marca.id, tokenAdmin);

    expect([visitante.status(), comum.status(), admin.status()]).toEqual([401, 403, 204]);
  });
});
