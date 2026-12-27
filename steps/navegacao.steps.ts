import type { Categoria } from '../src/components/Cabecalho';
import { expect } from '../src/fixtures';
import { Then, When } from './bdd';

When('acesso a categoria {string} pelo menu', async ({ cabecalho }, categoria: string) => {
  await cabecalho.abrirCategoria(categoria as Categoria);
});

When('troco o idioma para {string}', async ({ cabecalho }, idioma: string) => {
  await cabecalho.trocarIdioma(idioma);
});

Then('a opção de entrar deve aparecer como {string}', async ({ cabecalho }, texto: string) => {
  await expect(cabecalho.entrar).toHaveText(texto);
});
