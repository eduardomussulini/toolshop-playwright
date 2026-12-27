import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { z } from 'zod';
import { paymentData, type PaymentMethod } from '../data/payments';
import type { RegistrationData } from '../data/users';
import {
  cartSchema,
  invoiceSchema,
  brandSchema,
  pageOf,
  productPageSchema,
  tokenSchema,
  userSchema,
  type Product,
} from '../schemas';

/**
 * API client (the backend's "Page Object").
 *
 * It has two kinds of methods:
 *  - those that return an APIResponse: used by API tests, which check status and body;
 *  - setup helpers (createToken, registerUser, setUpCart...): they require success and return
 *    ready-to-use data, so other tests can build their scenario.
 */
export class ToolshopApi {
  constructor(private readonly request: APIRequestContext) {}

  private header(token?: string) {
    return token ? { Authorization: `Bearer ${token}` } : undefined;
  }

  /** Fails with a clear message when the scenario setup goes wrong. */
  private async requireSuccess<T extends z.ZodType>(
    response: APIResponse,
    schema: T,
    action: string,
  ): Promise<z.infer<T>> {
    if (!response.ok()) {
      throw new Error(`Failed to ${action}: HTTP ${response.status()} - ${await response.text()}`);
    }
    return schema.parse(await response.json());
  }

  // ---------- Users ----------

  login(email: string, password: string) {
    return this.request.post('/users/login', { data: { email, password } });
  }

  register(data: Partial<RegistrationData>) {
    return this.request.post('/users/register', { data });
  }

  currentUser(token?: string) {
    return this.request.get('/users/me', { headers: this.header(token) });
  }

  signOut(token: string) {
    return this.request.get('/users/logout', { headers: this.header(token) });
  }

  listUsers(token?: string) {
    return this.request.get('/users', { headers: this.header(token) });
  }

  changePassword(token: string, currentPassword: string, newPassword: string) {
    return this.request.post('/users/change-password', {
      headers: this.header(token),
      data: {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: newPassword,
      },
    });
  }

  deleteUser(id: string, token: string) {
    return this.request.delete(`/users/${id}`, { headers: this.header(token) });
  }

  async createToken(email: string, password: string): Promise<string> {
    const response = await this.login(email, password);
    return (await this.requireSuccess(response, tokenSchema, 'log in')).access_token;
  }

  async registerUser(data: RegistrationData) {
    const response = await this.register(data);
    return this.requireSuccess(response, userSchema.pick({ id: true }), 'register user');
  }

  // ---------- Products ----------

  listProducts(filters: Record<string, string | number> = {}) {
    return this.request.get('/products', { params: filters });
  }

  searchProducts(term: string) {
    return this.request.get('/products/search', { params: { q: term } });
  }

  getProduct(id: string) {
    return this.request.get(`/products/${id}`);
  }

  relatedProducts(id: string) {
    return this.request.get(`/products/${id}/related`);
  }

  /**
   * Looks in the catalog for a product that satisfies the condition.
   * The database is shared and wiped every hour: ids and prices change, so products are
   * picked by their characteristics and never by a fixed id.
   */
  async findProduct(
    description: string,
    predicate: (product: Product) => boolean,
  ): Promise<Product> {
    for (let pageNumber = 1, lastPage = 1; pageNumber <= lastPage; pageNumber++) {
      // Same price range the storefront uses by default.
      const response = await this.listProducts({ page: pageNumber, between: 'price,1,100' });
      const body = await this.requireSuccess(response, productPageSchema, 'list products');
      const found = body.data.find(predicate);
      if (found) return found;
      lastPage = body.last_page;
    }
    throw new Error(`No product found in the catalog: ${description}`);
  }

  // Location offers and Thor Hammer (limited to 1 unit) follow rules of their own.
  private isRegularStockItem = (p: Product) =>
    !!p.in_stock && !p.is_location_offer && p.name !== 'Thor Hammer';

  findEcoProduct() {
    return this.findProduct(
      'eco-friendly and in stock',
      (p) => this.isRegularStockItem(p) && p.is_eco_friendly,
    );
  }

  findRegularProduct() {
    return this.findProduct(
      'not eco-friendly and in stock',
      (p) => this.isRegularStockItem(p) && !p.is_eco_friendly,
    );
  }

  // ---------- Brands ----------

  listBrands() {
    return this.request.get('/brands');
  }

  getBrand(id: string) {
    return this.request.get(`/brands/${id}`);
  }

  createBrand(data: { name?: string; slug?: string }) {
    return this.request.post('/brands', { data });
  }

  updateBrand(id: string, data: { name: string; slug: string }) {
    return this.request.put(`/brands/${id}`, { data });
  }

  deleteBrand(id: string, token?: string) {
    return this.request.delete(`/brands/${id}`, { headers: this.header(token) });
  }

  async setUpBrand(data: { name: string; slug: string }) {
    return this.requireSuccess(await this.createBrand(data), brandSchema, 'create brand');
  }

  // ---------- Cart ----------

  createCart() {
    return this.request.post('/carts', { data: {} });
  }

  getCart(id: string) {
    return this.request.get(`/carts/${id}`);
  }

  addItem(cartId: string, productId: string, quantity: number) {
    return this.request.post(`/carts/${cartId}`, {
      data: { product_id: productId, quantity },
    });
  }

  changeQuantity(cartId: string, productId: string, quantity: number) {
    return this.request.put(`/carts/${cartId}/product/quantity`, {
      data: { product_id: productId, quantity },
    });
  }

  removeItem(cartId: string, productId: string) {
    return this.request.delete(`/carts/${cartId}/product/${productId}`);
  }

  deleteCart(id: string) {
    return this.request.delete(`/carts/${id}`);
  }

  async setUpCart(items: { productId: string; quantity: number }[] = []) {
    const response = await this.createCart();
    const { id } = await this.requireSuccess(
      response,
      cartSchema.pick({ id: true }),
      'create cart',
    );
    for (const item of items) {
      const addition = await this.addItem(id, item.productId, item.quantity);
      if (!addition.ok()) throw new Error(`Failed to add item: HTTP ${addition.status()}`);
    }
    return id;
  }

  // ---------- Payment and invoices ----------

  checkPayment(method: PaymentMethod, details = paymentData(method)) {
    return this.request.post('/payment/check', {
      data: { payment_method: method, payment_details: details },
    });
  }

  createInvoice(token: string | undefined, data: object) {
    return this.request.post('/invoices', { headers: this.header(token), data });
  }

  listInvoices(token?: string) {
    return this.request.get('/invoices', { headers: this.header(token) });
  }

  getInvoice(token: string | undefined, id: string) {
    return this.request.get(`/invoices/${id}`, { headers: this.header(token) });
  }

  /** Valid invoice body. The postcode is left out on purpose: with it, the API cross-checks city and state. */
  invoiceBody(cartId: string, method: PaymentMethod = 'cash-on-delivery') {
    return {
      cart_id: cartId,
      billing_street: '100 Test Street',
      billing_city: 'Valinhos',
      billing_state: 'Sao Paulo',
      billing_country: 'BR',
      payment_method: method,
      payment_details: paymentData(method),
    };
  }

  async setUpInvoice(token: string, items: { productId: string; quantity: number }[]) {
    const cartId = await this.setUpCart(items);
    const response = await this.createInvoice(token, this.invoiceBody(cartId));
    return this.requireSuccess(response, invoiceSchema, 'create invoice');
  }

  async customerInvoices(token: string) {
    const response = await this.listInvoices(token);
    const schema = pageOf(invoiceSchema.pick({ id: true, invoice_number: true }));
    return (await this.requireSuccess(response, schema, 'list invoices')).data;
  }

  // ---------- Favorites and contact ----------

  listFavorites(token?: string) {
    return this.request.get('/favorites', { headers: this.header(token) });
  }

  addToFavorites(token: string | undefined, productId: string) {
    return this.request.post('/favorites', {
      headers: this.header(token),
      data: { product_id: productId },
    });
  }

  deleteFavorite(token: string, id: string) {
    return this.request.delete(`/favorites/${id}`, { headers: this.header(token) });
  }

  sendMessage(data: Record<string, string>) {
    return this.request.post('/messages', { data });
  }
}
