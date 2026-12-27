import { expect, test } from '../../../src/fixtures';

test.describe('Site no celular', { tag: ['@regression', '@mobile'] }, () => {
  test('menu fica recolhido e abre pelo botão', async ({ homePage, header, contactPage }) => {
    await homePage.open();
    await expect(header.contact).toBeHidden();

    await header.mobileMenuButton.click();
    await header.contact.click();

    await contactPage.fillForm({ name: 'Ana' });
  });

  test('página não tem rolagem horizontal', async ({ page, homePage }) => {
    await homePage.open();
    await homePage.verifyProductsVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });
});
