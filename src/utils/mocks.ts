import type { Page } from '@playwright/test';
import { env } from './env';

/** Produto fictício completo, usado quando o teste controla a resposta do backend. */
export const produtoFicticio = (alteracoes: object = {}) => ({
  id: 'produto-ficticio-1',
  name: 'Martelo de Teste',
  description: 'Produto fictício devolvido por um mock.',
  price: 10,
  is_location_offer: false,
  is_rental: false,
  co2_rating: 'C',
  in_stock: true,
  is_eco_friendly: false,
  category: { id: 'c1', name: 'Hammer', slug: 'hammer', parent_id: null },
  brand: { id: 'm1', name: 'Marca Fictícia' },
  product_image: {
    id: 'i1',
    file_name: 'hammer01.avif',
    by_name: 'QA',
    by_url: 'https://example.com',
    source_name: 'QA',
    source_url: 'https://example.com',
    title: 'Martelo',
  },
  specs: [],
  ...alteracoes,
});

export const paginaDe = (itens: object[]) => ({
  current_page: 1,
  data: itens,
  from: itens.length ? 1 : null,
  last_page: 1,
  per_page: 9,
  to: itens.length || null,
  total: itens.length,
});

/** Responde pela API no lugar do servidor. "caminho" é relativo, por exemplo "/products". */
export async function simular(
  page: Page,
  caminho: string,
  resposta: { status?: number; json: unknown; atraso?: Promise<void> },
) {
  await page.route(
    (url) => url.href.startsWith(env.apiUrl) && url.pathname === caminho,
    async (rota) => {
      await resposta.atraso;
      await rota.fulfill({ status: resposta.status ?? 200, json: resposta.json });
    },
  );
}
