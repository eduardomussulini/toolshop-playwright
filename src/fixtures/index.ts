import type { Page } from '@playwright/test';
import { test as base } from 'playwright-bdd';
import { ToolshopApi } from '../api/ToolshopApi';
import { Header } from '../components/Header';
import { Toast } from '../components/Toast';
import { buildRegistration, type RegistrationData } from '../data/users';
import { AdminPage } from '../pages/AdminPage';
import { RegisterPage } from '../pages/RegisterPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ContactPage } from '../pages/ContactPage';
import { HomePage } from '../pages/HomePage';
import type { PostcodeAddress } from '../pages/postcodeAddress';
import { LoginPage } from '../pages/LoginPage';
import { AccountPage } from '../pages/AccountPage';
import { ProductPage } from '../pages/ProductPage';
import type { Product } from '../schemas';
import { env } from '../utils/env';

export interface Customer extends RegistrationData {
  id: string;
  token: string;
}

/** Scenario memory: what one step finds out and another one needs later. */
export interface ScenarioData {
  ecoProduct?: Product;
  regularProduct?: Product;
  product?: Product;
  registration?: RegistrationData;
  address?: PostcodeAddress;
  firstPageNames?: string[];
  invoiceNumber?: string;
}

interface Fixtures {
  api: ToolshopApi;
  adminToken: string;
  createCustomer: (overrides?: Partial<RegistrationData>) => Promise<Customer>;
  customer: Customer;
  authenticate: (token: string) => Promise<void>;
  useCart: (cartId: string, quantity: number) => Promise<void>;
  scenario: ScenarioData;
  header: Header;
  toast: Toast;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  homePage: HomePage;
  productPage: ProductPage;
  checkoutPage: CheckoutPage;
  contactPage: ContactPage;
  accountPage: AccountPage;
  adminPage: AdminPage;
}

/**
 * Fixtures: Playwright hands each test only what it asks for in its parameters, setting it up
 * before and cleaning it up after. They replace "new LoginPage()" and most beforeEach hooks.
 */
export const test = base.extend<Fixtures>({
  // ---------- API and data ----------

  api: async ({ playwright }, use) => {
    const request = await playwright.request.newContext({
      baseURL: env.apiUrl,
      // Without this header the API answers validation errors with a redirect instead of a 422.
      extraHTTPHeaders: { Accept: 'application/json' },
    });
    await use(new ToolshopApi(request));
    await request.dispose();
  },

  adminToken: async ({ api }, use) => {
    // The token lasts only a few minutes, so it is created per test, not once for the whole suite.
    await use(await api.createToken(env.admin.email, env.admin.password));
  },

  createCustomer: async ({ api }, use) => {
    const createdIds: string[] = [];

    await use(async (overrides) => {
      const data = buildRegistration(overrides);
      const { id } = await api.registerUser(data);
      createdIds.push(id);
      return { ...data, id, token: await api.createToken(data.email, data.password) };
    });

    // Best-effort cleanup: the API refuses to delete customers who have invoices, and that is not
    // a test failure. The public database is also wiped every hour.
    if (createdIds.length === 0) return;
    const login = await api.login(env.admin.email, env.admin.password);
    if (!login.ok()) return;
    const { access_token } = (await login.json()) as { access_token: string };
    for (const id of createdIds) await api.deleteUser(id, access_token);
  },

  customer: async ({ createCustomer }, use) => {
    await use(await createCustomer());
  },

  scenario: async ({}, use) => {
    await use({});
  },

  // ---------- State shortcuts (no need to repeat login and shopping in the UI) ----------

  authenticate: async ({ page }, use) => {
    await use((token) => writeToBrowserStorage(page, 'localStorage', { 'auth-token': token }));
  },

  useCart: async ({ page }, use) => {
    await use((cartId, quantity) =>
      writeToBrowserStorage(page, 'sessionStorage', {
        cart_id: cartId,
        cart_quantity: String(quantity),
      }),
    );
  },

  // ---------- Pages and components ----------

  header: async ({ page }, use) => use(new Header(page)),
  toast: async ({ page }, use) => use(new Toast(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  contactPage: async ({ page }, use) => use(new ContactPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  adminPage: async ({ page }, use) => use(new AdminPage(page)),
});

/** Opens a lightweight page just to have an origin where the data can be stored. */
async function writeToBrowserStorage(
  page: Page,
  storage: 'localStorage' | 'sessionStorage',
  data: Record<string, string>,
) {
  if (!page.url().startsWith(env.baseUrl)) await page.goto('/privacy');
  await page.evaluate(
    ({ storage, data }) => {
      for (const [key, value] of Object.entries(data)) window[storage].setItem(key, value);
    },
    { storage, data },
  );
}

export { expect } from '@playwright/test';
