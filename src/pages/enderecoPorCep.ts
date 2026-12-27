import { expect, type Page } from '@playwright/test';

export interface EnderecoPorCep {
  street: string;
  city: string;
  state: string;
}

/**
 * Preenche país, CEP e número e espera o sistema completar rua, cidade e estado.
 * O mesmo bloco existe no cadastro e no checkout, por isso fica em um só lugar.
 *
 * A espera é pela resposta da consulta, e não por tempo fixo (nada de waitForTimeout).
 * Ela é registrada ANTES da ação: se viesse depois, a resposta poderia já ter passado.
 */
export async function preencherEnderecoPorCep(
  page: Page,
  dados: { pais: string; cep: string; numero: string },
): Promise<EnderecoPorCep> {
  const consulta = page.waitForResponse((resposta) => {
    const url = new URL(resposta.url());
    return (
      url.pathname.endsWith('/postcode-lookup') &&
      url.searchParams.get('postcode') === dados.cep &&
      url.searchParams.get('house_number') === dados.numero
    );
  });

  await page.getByTestId('country').selectOption(dados.pais);
  await page.getByTestId('postal_code').fill(dados.cep);
  await page.getByTestId('house_number').fill(dados.numero);

  const endereco = (await (await consulta).json()) as EnderecoPorCep;
  await expect(page.getByTestId('city')).toHaveValue(endereco.city);
  return endereco;
}
