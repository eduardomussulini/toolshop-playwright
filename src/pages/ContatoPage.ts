import { expect, type Page } from '@playwright/test';

export interface MensagemDeContato {
  nome?: string;
  sobrenome?: string;
  email?: string;
  assunto?: string;
  mensagem?: string;
}

export class ContatoPage {
  constructor(private readonly page: Page) {}

  async acessar() {
    await this.page.goto('/contact');
    await expect(this.page.getByTestId('contact-submit')).toBeVisible();
  }

  async preencher(dados: MensagemDeContato) {
    if (dados.nome) await this.page.getByTestId('first-name').fill(dados.nome);
    if (dados.sobrenome) await this.page.getByTestId('last-name').fill(dados.sobrenome);
    if (dados.email) await this.page.getByTestId('email').fill(dados.email);
    if (dados.assunto) {
      await this.page.getByTestId('subject').selectOption({ label: dados.assunto });
    }
    if (dados.mensagem) await this.page.getByTestId('message').fill(dados.mensagem);
  }

  /** O arquivo é criado em memória: não precisamos guardar anexos no repositório. */
  async anexar(nome: string, tipo: string, conteudo = '') {
    await this.page
      .getByTestId('attachment')
      .setInputFiles({ name: nome, mimeType: tipo, buffer: Buffer.from(conteudo) });
  }

  async enviar() {
    await this.page.getByTestId('contact-submit').click();
  }

  async validarConfirmacao() {
    await expect(this.page.getByRole('alert')).toContainText('Thanks for your message!');
  }

  async validarErroNoCampo(campo: string, mensagem: string) {
    await expect(this.page.getByTestId(`${campo}-error`)).toContainText(mensagem);
  }
}
