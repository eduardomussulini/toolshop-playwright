import { dadosDePagamento, type MetodoDePagamento } from '../src/data/pagamentos';
import { gerarEmail } from '../src/data/usuarios';
import { expect } from '../src/fixtures';
import type { CheckoutPage } from '../src/pages/CheckoutPage';
import { Given, Then, When } from './bdd';

const irAoEnderecoComoConvidado = async (checkoutPage: CheckoutPage) => {
  await checkoutPage.avancarDoCarrinho();
  await checkoutPage.seguirComoConvidado({
    email: gerarEmail(),
    nome: 'Convidado',
    sobrenome: 'Teste',
  });
};

When('sigo para o checkout como cliente logado', async ({ checkoutPage }) => {
  await checkoutPage.acessar();
  await checkoutPage.avancarDoCarrinho();
  await checkoutPage.seguirComoClienteLogado();
});

When('sigo para o checkout como convidado', async ({ checkoutPage }) => {
  await irAoEnderecoComoConvidado(checkoutPage);
});

When('informo o endereço de cobrança', async ({ checkoutPage }) => {
  await checkoutPage.informarEndereco();
});

Given('que cheguei ao pagamento como convidado', async ({ checkoutPage }) => {
  await irAoEnderecoComoConvidado(checkoutPage);
  await checkoutPage.informarEndereco();
});

When('pago com {string}', async ({ checkoutPage, contexto }, metodo: string) => {
  await checkoutPage.preencherPagamento(metodo as MetodoDePagamento);
  await checkoutPage.validarPagamento();
  contexto.numeroDaFatura = await checkoutPage.confirmarPedido();
});

When(
  'preencho o cartão com {string} igual a {string}',
  async ({ checkoutPage }, campo: string, valor: string) => {
    // Só um campo inválido por vez: se falhar, sabemos exatamente qual regra quebrou.
    await checkoutPage.preencherPagamento('credit-card', {
      ...dadosDePagamento('credit-card'),
      [campo]: valor,
    });
  },
);

Then('devo receber o número da fatura', async ({ contexto }) => {
  expect(contexto.numeroDaFatura).toMatch(/^INV-\d+$/);
});

// Confere pela API que o pedido existe de verdade, e não só na mensagem da tela.
Then('a fatura deve constar na conta do cliente', async ({ api, cliente, contexto }) => {
  const token = await api.criarToken(cliente.email, cliente.password);
  const faturas = await api.faturasDoCliente(token);
  expect(faturas.map((f) => f.invoice_number)).toContain(contexto.numeroDaFatura);
});

Then('devo ver o erro de pagamento {string}', async ({ page }, mensagem: string) => {
  await expect(page.locator('.alert-danger').getByText(mensagem)).toBeVisible();
});

Then('não devo conseguir finalizar o pagamento', async ({ checkoutPage }) => {
  await expect(checkoutPage.botaoFinalizar).toBeDisabled();
});
