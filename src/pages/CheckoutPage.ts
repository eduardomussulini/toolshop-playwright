import { expect, type Locator, type Page } from '@playwright/test';
import { dadosDePagamento, type MetodoDePagamento } from '../data/pagamentos';
import { paraNumero } from '../utils/precos';
import { preencherEnderecoPorCep } from './enderecoPorCep';

/** Os quatro passos do checkout: carrinho, identificação, endereço e pagamento. */
export class CheckoutPage {
  readonly linhas: Locator;
  readonly total: Locator;
  readonly descontoEcologico: Locator;
  readonly carrinhoVazio: Locator;
  readonly botaoFinalizar: Locator;
  readonly pagamentoAprovado: Locator;
  readonly pagamentoRecusado: Locator;
  readonly confirmacao: Locator;

  constructor(private readonly page: Page) {
    this.linhas = page.getByRole('row').filter({ has: page.getByTestId('product-title') });
    this.total = page.getByTestId('cart-total');
    this.descontoEcologico = page.getByTestId('cart-eco-discount');
    this.carrinhoVazio = page.getByText('The cart is empty. Nothing to display.');
    this.botaoFinalizar = page.getByTestId('finish');
    this.pagamentoAprovado = page.getByTestId('payment-success-message');
    this.pagamentoRecusado = page.getByTestId('payment-error-message');
    this.confirmacao = page.locator('#order-confirmation');
  }

  async acessar() {
    await this.page.goto('/checkout');
  }

  // ---------- Passo 1: carrinho ----------

  linhaDe(produto: string): Locator {
    return this.linhas.filter({ has: this.page.getByText(produto, { exact: true }) });
  }

  async alterarQuantidade(produto: string, quantidade: number) {
    const campo = this.linhaDe(produto).getByTestId('product-quantity');
    await campo.fill(String(quantidade));
    // A tela só recalcula quando o campo perde o foco.
    await campo.blur();
  }

  async removerProduto(produto: string) {
    // O botão de remover não tem data-test nem texto acessível: resta o CSS.
    await this.linhaDe(produto).locator('a.btn-danger').click();
  }

  async validarTotal(esperado: number) {
    // Repete a leitura até bater, porque o total é recalculado de forma assíncrona.
    await expect
      .poll(async () => paraNumero(await this.total.innerText()), { message: 'total do carrinho' })
      .toBeCloseTo(esperado, 1);
  }

  async avancarDoCarrinho() {
    await this.page.getByTestId('proceed-1').click();
  }

  // ---------- Passo 2: identificação ----------

  async seguirComoClienteLogado() {
    // Ao entrar no passo do endereço, a tela busca os dados do cliente e preenche o formulário.
    // Sem esta espera, a resposta poderia apagar o que o teste digitar em seguida.
    const dadosDoCliente = this.page.waitForResponse(
      (r) => r.url().endsWith('/users/me') && r.request().method() === 'GET',
    );
    await this.page.getByTestId('proceed-2').click();
    await dadosDoCliente;
  }

  async seguirComoConvidado(convidado: { email: string; nome: string; sobrenome: string }) {
    await this.page.getByRole('tab', { name: 'Continue as Guest' }).click();
    await this.page.getByTestId('guest-email').fill(convidado.email);
    await this.page.getByTestId('guest-first-name').fill(convidado.nome);
    await this.page.getByTestId('guest-last-name').fill(convidado.sobrenome);
    await this.page.getByTestId('guest-submit').click();
    await this.page.getByTestId('proceed-2-guest').click();
  }

  // ---------- Passo 3: endereço ----------

  async informarEndereco(endereco = { pais: 'BR', cep: '01310-100', numero: '1578' }) {
    await preencherEnderecoPorCep(this.page, endereco);
    await this.page.getByTestId('proceed-3').click();
  }

  // ---------- Passo 4: pagamento ----------

  async preencherPagamento(metodo: MetodoDePagamento, dados = dadosDePagamento(metodo)) {
    await this.page.getByTestId('payment-method').selectOption(metodo);
    for (const [campo, valor] of Object.entries(dados)) {
      const elemento = this.page.getByTestId(campo);
      if (campo === 'monthly_installments') await elemento.selectOption(valor);
      else await elemento.fill(valor);
    }
    // Tira o foco do último campo para disparar as validações do formulário.
    await this.page.keyboard.press('Tab');
  }

  async validarPagamento() {
    await expect(this.botaoFinalizar).toHaveText(/Check payment/);
    await this.botaoFinalizar.click();
  }

  /** Confirma o pedido e devolve o número da fatura. */
  async confirmarPedido(): Promise<string> {
    await expect(this.pagamentoAprovado).toHaveText('Payment was successful');
    await this.botaoFinalizar.click();
    await expect(this.confirmacao).toContainText(/INV-\d+/);
    const texto = await this.confirmacao.innerText();
    return texto.match(/INV-\d+/)![0];
  }
}
