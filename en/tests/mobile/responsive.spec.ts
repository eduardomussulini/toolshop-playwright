import { expect, test } from '../../../src/fixtures';

test.describe('Site on a phone', { tag: ['@regression', '@mobile'] }, () => {
  test('menu is collapsed and opens with the button', async ({ homePage, header, contactPage }) => {
    await homePage.open();
    await expect(header.contact).toBeHidden();

    await header.mobileMenuButton.click();
    await header.contact.click();

    await contactPage.fillForm({ name: 'Ana' });
  });

  test('page has no horizontal scroll', async ({ page, homePage }) => {
    await homePage.open();
    await homePage.verifyProductsVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });
});
