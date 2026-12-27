import type { Category } from '../../src/components/Header';
import { expect } from '../../src/fixtures';
import { Then, When } from './bdd';

When('I open the category {string} from the menu', async ({ header }, category: string) => {
  await header.openCategory(category as Category);
});

When('I change the language to {string}', async ({ header }, language: string) => {
  await header.changeLanguage(language);
});

Then('the sign in option should read {string}', async ({ header }, text: string) => {
  await expect(header.signIn).toHaveText(text);
});
