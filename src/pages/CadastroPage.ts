import { expect, type Page } from '@playwright/test';
import type { DadosDeCadastro } from '../data/usuarios';
import { preencherEnderecoPorCep, type EnderecoPorCep } from './enderecoPorCep';

export class CadastroPage {
  constructor(private readonly page: Page) {}

  async acessar() {
    await this.page.goto('/auth/register');
    await expect(this.page.getByTestId('register-submit')).toBeVisible();
  }

  async preencherFormulario(dados: DadosDeCadastro): Promise<EnderecoPorCep> {
    await this.page.getByTestId('first-name').fill(dados.first_name);
    await this.page.getByTestId('last-name').fill(dados.last_name);
    await this.page.getByTestId('dob').fill(dados.dob);
    await this.page.getByTestId('phone').fill(dados.phone);
    await this.page.getByTestId('email').fill(dados.email);
    await this.page.getByTestId('password').fill(dados.password);
    return preencherEnderecoPorCep(this.page, {
      pais: dados.address.country,
      cep: dados.address.postal_code,
      numero: dados.address.house_number,
    });
  }

  async enviar() {
    await this.page.getByTestId('register-submit').click();
  }

  async validarEnderecoPreenchido(endereco: EnderecoPorCep) {
    await expect(this.page.getByTestId('street')).toHaveValue(endereco.street);
    await expect(this.page.getByTestId('city')).toHaveValue(endereco.city);
    await expect(this.page.getByTestId('state')).toHaveValue(endereco.state);
  }

  async validarErroNoCampo(campo: string, mensagem: string) {
    await expect(this.page.getByTestId(`${campo}-error`)).toContainText(mensagem);
  }

  async validarErroNoEnvio(mensagem: string) {
    await expect(this.page.getByTestId('register-error')).toContainText(mensagem);
  }
}
