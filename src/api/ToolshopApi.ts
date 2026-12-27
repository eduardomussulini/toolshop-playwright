import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { z } from 'zod';
import { dadosDePagamento, type MetodoDePagamento } from '../data/pagamentos';
import type { DadosDeCadastro } from '../data/usuarios';
import {
  carrinhoSchema,
  faturaSchema,
  marcaSchema,
  paginaDe,
  paginaDeProdutosSchema,
  tokenSchema,
  usuarioSchema,
  type Produto,
} from '../schemas';

/**
 * Cliente da API (o "Page Object" do backend).
 *
 * Dois tipos de método:
 *  - os que devolvem APIResponse: usados nos testes de API, que conferem status e corpo;
 *  - os "de preparo" (criarToken, cadastrarUsuario, prepararCarrinho...): já exigem sucesso
 *    e devolvem os dados prontos, para montar o cenário de outros testes.
 */
export class ToolshopApi {
  constructor(private readonly request: APIRequestContext) {}

  private cabecalho(token?: string) {
    return token ? { Authorization: `Bearer ${token}` } : undefined;
  }

  /** Falha com uma mensagem clara quando o preparo do cenário não dá certo. */
  private async exigir<T extends z.ZodType>(
    resposta: APIResponse,
    schema: T,
    acao: string,
  ): Promise<z.infer<T>> {
    if (!resposta.ok()) {
      throw new Error(`Falha ao ${acao}: HTTP ${resposta.status()} - ${await resposta.text()}`);
    }
    return schema.parse(await resposta.json());
  }

  // ---------- Usuários ----------

  login(email: string, password: string) {
    return this.request.post('/users/login', { data: { email, password } });
  }

  cadastrar(dados: Partial<DadosDeCadastro>) {
    return this.request.post('/users/register', { data: dados });
  }

  usuarioLogado(token?: string) {
    return this.request.get('/users/me', { headers: this.cabecalho(token) });
  }

  sair(token: string) {
    return this.request.get('/users/logout', { headers: this.cabecalho(token) });
  }

  listarUsuarios(token?: string) {
    return this.request.get('/users', { headers: this.cabecalho(token) });
  }

  alterarSenha(token: string, atual: string, nova: string) {
    return this.request.post('/users/change-password', {
      headers: this.cabecalho(token),
      data: { current_password: atual, new_password: nova, new_password_confirmation: nova },
    });
  }

  excluirUsuario(id: string, token: string) {
    return this.request.delete(`/users/${id}`, { headers: this.cabecalho(token) });
  }

  async criarToken(email: string, password: string): Promise<string> {
    const resposta = await this.login(email, password);
    return (await this.exigir(resposta, tokenSchema, 'fazer login')).access_token;
  }

  async cadastrarUsuario(dados: DadosDeCadastro) {
    const resposta = await this.cadastrar(dados);
    return this.exigir(resposta, usuarioSchema.pick({ id: true }), 'cadastrar usuário');
  }

  // ---------- Produtos ----------

  listarProdutos(filtros: Record<string, string | number> = {}) {
    return this.request.get('/products', { params: filtros });
  }

  buscarProdutos(termo: string) {
    return this.request.get('/products/search', { params: { q: termo } });
  }

  obterProduto(id: string) {
    return this.request.get(`/products/${id}`);
  }

  produtosRelacionados(id: string) {
    return this.request.get(`/products/${id}/related`);
  }

  /**
   * Procura no catálogo um produto que atenda à condição.
   * A base é compartilhada e reiniciada com frequência: ids e preços mudam, então
   * escolhemos o produto pela característica, e nunca por um id fixo.
   */
  async encontrarProduto(
    descricao: string,
    condicao: (produto: Produto) => boolean,
  ): Promise<Produto> {
    for (let pagina = 1, ultima = 1; pagina <= ultima; pagina++) {
      // Mesma faixa de preço que a vitrine usa por padrão.
      const resposta = await this.listarProdutos({ page: pagina, between: 'price,1,100' });
      const corpo = await this.exigir(resposta, paginaDeProdutosSchema, 'listar produtos');
      const achado = corpo.data.find(condicao);
      if (achado) return achado;
      ultima = corpo.last_page;
    }
    throw new Error(`Nenhum produto encontrado no catálogo: ${descricao}`);
  }

  // Ofertas por localização e o Thor Hammer (limitado a 1 unidade) têm regras próprias.
  private produtoSimples = (p: Produto) =>
    !!p.in_stock && !p.is_location_offer && p.name !== 'Thor Hammer';

  produtoEcologico() {
    return this.encontrarProduto(
      'ecológico e em estoque',
      (p) => this.produtoSimples(p) && p.is_eco_friendly,
    );
  }

  produtoComum() {
    return this.encontrarProduto(
      'não ecológico e em estoque',
      (p) => this.produtoSimples(p) && !p.is_eco_friendly,
    );
  }

  // ---------- Marcas ----------

  listarMarcas() {
    return this.request.get('/brands');
  }

  obterMarca(id: string) {
    return this.request.get(`/brands/${id}`);
  }

  criarMarca(dados: { name?: string; slug?: string }) {
    return this.request.post('/brands', { data: dados });
  }

  atualizarMarca(id: string, dados: { name: string; slug: string }) {
    return this.request.put(`/brands/${id}`, { data: dados });
  }

  excluirMarca(id: string, token?: string) {
    return this.request.delete(`/brands/${id}`, { headers: this.cabecalho(token) });
  }

  async prepararMarca(dados: { name: string; slug: string }) {
    return this.exigir(await this.criarMarca(dados), marcaSchema, 'criar marca');
  }

  // ---------- Carrinho ----------

  criarCarrinho() {
    return this.request.post('/carts', { data: {} });
  }

  obterCarrinho(id: string) {
    return this.request.get(`/carts/${id}`);
  }

  adicionarItem(carrinhoId: string, produtoId: string, quantidade: number) {
    return this.request.post(`/carts/${carrinhoId}`, {
      data: { product_id: produtoId, quantity: quantidade },
    });
  }

  alterarQuantidade(carrinhoId: string, produtoId: string, quantidade: number) {
    return this.request.put(`/carts/${carrinhoId}/product/quantity`, {
      data: { product_id: produtoId, quantity: quantidade },
    });
  }

  removerItem(carrinhoId: string, produtoId: string) {
    return this.request.delete(`/carts/${carrinhoId}/product/${produtoId}`);
  }

  excluirCarrinho(id: string) {
    return this.request.delete(`/carts/${id}`);
  }

  async prepararCarrinho(itens: { produtoId: string; quantidade: number }[] = []) {
    const resposta = await this.criarCarrinho();
    const { id } = await this.exigir(resposta, carrinhoSchema.pick({ id: true }), 'criar carrinho');
    for (const item of itens) {
      const adicao = await this.adicionarItem(id, item.produtoId, item.quantidade);
      if (!adicao.ok()) throw new Error(`Falha ao adicionar item: HTTP ${adicao.status()}`);
    }
    return id;
  }

  // ---------- Pagamento e faturas ----------

  validarPagamento(metodo: MetodoDePagamento, detalhes = dadosDePagamento(metodo)) {
    return this.request.post('/payment/check', {
      data: { payment_method: metodo, payment_details: detalhes },
    });
  }

  criarFatura(token: string | undefined, dados: object) {
    return this.request.post('/invoices', { headers: this.cabecalho(token), data: dados });
  }

  listarFaturas(token?: string) {
    return this.request.get('/invoices', { headers: this.cabecalho(token) });
  }

  obterFatura(token: string | undefined, id: string) {
    return this.request.get(`/invoices/${id}`, { headers: this.cabecalho(token) });
  }

  /** Corpo válido de fatura. Sem CEP de propósito: com ele, a API cruza CEP, cidade e estado. */
  corpoDaFatura(carrinhoId: string, metodo: MetodoDePagamento = 'cash-on-delivery') {
    return {
      cart_id: carrinhoId,
      billing_street: 'Rua dos Testes 100',
      billing_city: 'Valinhos',
      billing_state: 'Sao Paulo',
      billing_country: 'BR',
      payment_method: metodo,
      payment_details: dadosDePagamento(metodo),
    };
  }

  async prepararFatura(token: string, itens: { produtoId: string; quantidade: number }[]) {
    const carrinhoId = await this.prepararCarrinho(itens);
    const resposta = await this.criarFatura(token, this.corpoDaFatura(carrinhoId));
    return this.exigir(resposta, faturaSchema, 'criar fatura');
  }

  async faturasDoCliente(token: string) {
    const resposta = await this.listarFaturas(token);
    const esquema = paginaDe(faturaSchema.pick({ id: true, invoice_number: true }));
    return (await this.exigir(resposta, esquema, 'listar faturas')).data;
  }

  // ---------- Favoritos e contato ----------

  listarFavoritos(token?: string) {
    return this.request.get('/favorites', { headers: this.cabecalho(token) });
  }

  favoritar(token: string | undefined, produtoId: string) {
    return this.request.post('/favorites', {
      headers: this.cabecalho(token),
      data: { product_id: produtoId },
    });
  }

  excluirFavorito(token: string, id: string) {
    return this.request.delete(`/favorites/${id}`, { headers: this.cabecalho(token) });
  }

  enviarMensagem(dados: Record<string, string>) {
    return this.request.post('/messages', { data: dados });
  }
}
