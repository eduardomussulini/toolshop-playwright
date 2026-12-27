import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../../../src/fixtures';

/*
 * axe finds part of the accessibility (WCAG) problems automatically.
 * The test fails only on NEW critical violations: the full report is attached, and known ones are
 * listed in "knownViolations" with the reason. The test keeps watch without being always red.
 */
const pages: { name: string; path: string; readyTestId: string; knownViolations: string[] }[] = [
  { name: 'home', path: '/', readyTestId: 'product-name', knownViolations: [] },
  // The "show password" button is only an icon, with no name for screen readers (docs/FINDINGS.md).
  {
    name: 'login',
    path: '/auth/login',
    readyTestId: 'login-submit',
    knownViolations: ['button-name'],
  },
  {
    name: 'registration',
    path: '/auth/register',
    readyTestId: 'register-submit',
    knownViolations: ['button-name'],
  },
  { name: 'contact', path: '/contact', readyTestId: 'contact-submit', knownViolations: [] },
];

test.describe('Accessibility', { tag: ['@regression', '@a11y'] }, () => {
  for (const { name, path, readyTestId, knownViolations } of pages) {
    test(`${name} page has no new critical violations`, async ({ page }, testInfo) => {
      await page.goto(path);
      await expect(page.getByTestId(readyTestId).first()).toBeVisible();

      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      await testInfo.attach('axe-report.json', {
        body: JSON.stringify(violations, null, 2),
        contentType: 'application/json',
      });
      const newViolations = violations
        .filter((v) => v.impact === 'critical' && !knownViolations.includes(v.id))
        .map((v) => `${v.id}: ${v.help} (${v.nodes.length} element(s))`);
      expect(newViolations).toEqual([]);
    });
  }

  test('login works using only the keyboard', async ({
    page,
    loginPage,
    accountPage,
    customer,
  }) => {
    await loginPage.open();

    await loginPage.email.focus();
    await page.keyboard.type(customer.email);
    await page.keyboard.press('Tab');
    await expect(loginPage.password).toBeFocused();
    await page.keyboard.type(customer.password);
    await page.keyboard.press('Enter');

    await accountPage.verifyMyAccount();
  });
});
