import { expect, type Locator, type Page } from '@playwright/test';
import { paraNumero } from '../utils/precos';

export class HomePage {
  /** Cartões de produto. Cada um é um link para /product/{id}. */
  readonly cartoes: Locator;
  readonly nomes: Locator;
  readonly semResultados: Locator;
  readonly termoBuscado: Locator;
  readonly esqueletos: Locator;

  constructor(private readonly page: Page) {
    this.cartoes = page.locator('a.card[href*="/product/"]');
    this.nomes = page.getByTestId('product-name');
    this.semResultados = page.getByTestId('no-results');
    this.termoBuscado = page.getByTestId('search-term');
    this.esqueletos = page.locator('.card.skeleton');
  }

  async acessar() {
    await this.page.goto('/');
  }

  async validarVitrine() {
    await expect(this.cartoes.first()).toBeVisible();
  }

  async buscar(termo: string) {
    await this.page.getByTestId('search-query').fill(termo);
    await this.page.getByTestId('search-submit').click();
    await expect(this.termoBuscado).toHaveText(termo);
    // A própria aplicação sinaliza o fim da busca neste atributo.
    await expect(this.page.getByTestId('search_completed')).toBeAttached();
  }

  async limparBusca() {
    await this.page.getByTestId('search-reset').click();
    await expect(this.termoBuscado).toBeHidden();
  }

  async ordenarPor(opcao: string) {
    await this.page.getByTestId('sort').selectOption({ label: opcao });
    await expect(this.page.getByTestId('sorting_completed')).toBeAttached();
  }

  async filtrarPor(nome: string) {
    await this.page.getByLabel(nome, { exact: true }).check();
    await expect(this.page.getByTestId('filter_completed')).toBeAttached();
  }

  async filtrarEcologicos() {
    await this.page.getByTestId('eco-friendly-filter').check();
  }

  async validarSomenteEcologicos() {
    const semSelo = this.cartoes.filter({ hasNot: this.page.getByTestId('eco-badge') });
    await expect(semSelo).toHaveCount(0);
    await expect(this.cartoes.first()).toBeVisible();
  }

  async lerPrecos(): Promise<number[]> {
    const textos = await this.page.getByTestId('product-price').allInnerTexts();
    return textos.map(paraNumero);
  }

  async irParaPagina(numero: number) {
    await this.page.getByRole('button', { name: `Page-${numero}`, exact: true }).click();
    await expect(this.page.locator('.page-item.active')).toHaveText(String(numero));
  }

  cartaoDe(nome: string): Locator {
    return this.cartoes.filter({ has: this.page.getByText(nome, { exact: true }) });
  }

  async abrirPrimeiroProduto() {
    await this.nomes.first().click();
  }
}
