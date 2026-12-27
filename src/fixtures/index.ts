import type { Page } from '@playwright/test';
import { test as base } from 'playwright-bdd';
import { ToolshopApi } from '../api/ToolshopApi';
import { Cabecalho } from '../components/Cabecalho';
import { Notificacao } from '../components/Notificacao';
import { gerarCadastro, type DadosDeCadastro } from '../data/usuarios';
import { AdminPage } from '../pages/AdminPage';
import { CadastroPage } from '../pages/CadastroPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ContatoPage } from '../pages/ContatoPage';
import { HomePage } from '../pages/HomePage';
import type { EnderecoPorCep } from '../pages/enderecoPorCep';
import { LoginPage } from '../pages/LoginPage';
import { MinhaContaPage } from '../pages/MinhaContaPage';
import { ProdutoPage } from '../pages/ProdutoPage';
import type { Produto } from '../schemas';
import { env } from '../utils/env';

export interface Cliente extends DadosDeCadastro {
  id: string;
  token: string;
}

/** Memória do cenário: o que um step descobre e outro precisa usar depois. */
export interface Contexto {
  ecologico?: Produto;
  comum?: Produto;
  produto?: Produto;
  cadastro?: DadosDeCadastro;
  endereco?: EnderecoPorCep;
  nomesDaPrimeiraPagina?: string[];
  numeroDaFatura?: string;
}

interface Fixtures {
  api: ToolshopApi;
  tokenAdmin: string;
  criarCliente: (alteracoes?: Partial<DadosDeCadastro>) => Promise<Cliente>;
  cliente: Cliente;
  autenticar: (token: string) => Promise<void>;
  usarCarrinho: (carrinhoId: string, quantidade: number) => Promise<void>;
  contexto: Contexto;
  cabecalho: Cabecalho;
  notificacao: Notificacao;
  loginPage: LoginPage;
  cadastroPage: CadastroPage;
  homePage: HomePage;
  produtoPage: ProdutoPage;
  checkoutPage: CheckoutPage;
  contatoPage: ContatoPage;
  minhaContaPage: MinhaContaPage;
  adminPage: AdminPage;
}

/**
 * Fixtures: o Playwright entrega a cada teste só o que ele pede nos parâmetros,
 * prepara antes e limpa depois. Substitui o "new LoginPage()" e boa parte dos beforeEach.
 */
export const test = base.extend<Fixtures>({
  // ---------- API e dados ----------

  api: async ({ playwright }, use) => {
    const request = await playwright.request.newContext({
      baseURL: env.apiUrl,
      // Sem este cabeçalho, a API responde erros de validação com redirecionamento em vez de 422.
      extraHTTPHeaders: { Accept: 'application/json' },
    });
    await use(new ToolshopApi(request));
    await request.dispose();
  },

  tokenAdmin: async ({ api }, use) => {
    // O token vale poucos minutos, então é criado por teste, e não uma vez para a suíte toda.
    await use(await api.criarToken(env.admin.email, env.admin.password));
  },

  criarCliente: async ({ api }, use) => {
    const criados: string[] = [];

    await use(async (alteracoes) => {
      const dados = gerarCadastro(alteracoes);
      const { id } = await api.cadastrarUsuario(dados);
      criados.push(id);
      return { ...dados, id, token: await api.criarToken(dados.email, dados.password) };
    });

    // Limpeza de melhor esforço: a API recusa excluir quem já tem fatura, e isso não é
    // falha do teste. A base pública também é reiniciada de tempos em tempos.
    if (criados.length === 0) return;
    const login = await api.login(env.admin.email, env.admin.password);
    if (!login.ok()) return;
    const { access_token } = (await login.json()) as { access_token: string };
    for (const id of criados) await api.excluirUsuario(id, access_token);
  },

  cliente: async ({ criarCliente }, use) => {
    await use(await criarCliente());
  },

  contexto: async ({}, use) => {
    await use({});
  },

  // ---------- Atalhos de estado (evitam repetir login e compra pela tela) ----------

  autenticar: async ({ page }, use) => {
    await use((token) => gravarNoNavegador(page, 'localStorage', { 'auth-token': token }));
  },

  usarCarrinho: async ({ page }, use) => {
    await use((carrinhoId, quantidade) =>
      gravarNoNavegador(page, 'sessionStorage', {
        cart_id: carrinhoId,
        cart_quantity: String(quantidade),
      }),
    );
  },

  // ---------- Páginas e componentes ----------

  cabecalho: async ({ page }, use) => use(new Cabecalho(page)),
  notificacao: async ({ page }, use) => use(new Notificacao(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  cadastroPage: async ({ page }, use) => use(new CadastroPage(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  produtoPage: async ({ page }, use) => use(new ProdutoPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  contatoPage: async ({ page }, use) => use(new ContatoPage(page)),
  minhaContaPage: async ({ page }, use) => use(new MinhaContaPage(page)),
  adminPage: async ({ page }, use) => use(new AdminPage(page)),
});

/** Abre uma página leve do site só para existir uma origem onde gravar os dados. */
async function gravarNoNavegador(
  page: Page,
  local: 'localStorage' | 'sessionStorage',
  dados: Record<string, string>,
) {
  if (!page.url().startsWith(env.baseUrl)) await page.goto('/privacy');
  await page.evaluate(
    ({ local, dados }) => {
      for (const [chave, valor] of Object.entries(dados)) window[local].setItem(chave, valor);
    },
    { local, dados },
  );
}

export { expect } from '@playwright/test';
