import type { Category } from '../../src/components/Header';
import { expect } from '../../src/fixtures';
import { Then, When } from './bdd';

When('acesso a categoria {string} pelo menu', async ({ header }, category: string) => {
  await header.openCategory(category as Category);
});

When('troco o idioma para {string}', async ({ header }, language: string) => {
  await header.changeLanguage(language);
});

Then('a opção de entrar deve aparecer como {string}', async ({ header }, text: string) => {
  await expect(header.signIn).toHaveText(text);
});
