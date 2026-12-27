import { expect, type Locator, type Page } from '@playwright/test';

export class ProdutoPage {
  readonly nome: Locator;
  readonly preco: Locator;
  readonly quantidade: Locator;
  readonly adicionarAoCarrinho: Locator;
  readonly foraDeEstoque: Locator;
  readonly marca: Locator;
  readonly categoria: Locator;

  constructor(private readonly page: Page) {
    this.nome = page.getByRole('heading', { level: 1 });
    this.preco = page.getByTestId('unit-price');
    this.quantidade = page.getByTestId('quantity');
    this.adicionarAoCarrinho = page.getByTestId('add-to-cart');
    this.foraDeEstoque = page.getByTestId('out-of-stock');
    this.marca = page.getByLabel('brand', { exact: true });
    this.categoria = page.getByLabel('category', { exact: true });
  }

  async acessar(produtoId: string) {
    await this.page.goto(`/product/${produtoId}`);
    await expect(this.adicionarAoCarrinho).toBeVisible();
  }

  async aumentarQuantidade(vezes: number) {
    for (let i = 0; i < vezes; i++) await this.page.getByTestId('increase-quantity').click();
  }

  async diminuirQuantidade() {
    await this.page.getByTestId('decrease-quantity').click();
  }

  async favoritar() {
    await this.page.getByTestId('add-to-favorites').click();
  }
}
