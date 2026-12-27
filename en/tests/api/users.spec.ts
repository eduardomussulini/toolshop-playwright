import { buildRegistration, buildPassword, birthDateForAge } from '../../../src/data/users';
import { expect, test } from '../../../src/fixtures';
import { pageOf, tokenSchema, userSchema } from '../../../src/schemas';
import { env } from '../../../src/utils/env';

test.describe('API - Authentication', { tag: '@regression' }, () => {
  test(
    'valid login returns a token that follows the contract',
    { tag: '@smoke' },
    async ({ api, customer }) => {
      const response = await api.login(customer.email, customer.password);

      expect(response.status()).toBe(200);
      tokenSchema.parse(await response.json());
    },
  );

  test('wrong password returns 401', async ({ api, customer }) => {
    const response = await api.login(customer.email, buildPassword());

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: 'Unauthorized' });
  });

  test('account is locked (423) after three failures, even with the right password', async ({
    api,
    customer,
  }) => {
    for (let i = 0; i < 3; i++) {
      expect((await api.login(customer.email, buildPassword())).status()).toBe(401);
    }

    const response = await api.login(customer.email, customer.password);

    expect(response.status()).toBe(423);
    expect((await response.json()).error).toContain('Account locked');
  });

  test('token stops working after logout', async ({ api, customer }) => {
    expect((await api.currentUser(customer.token)).status()).toBe(200);

    expect((await api.signOut(customer.token)).status()).toBe(200);

    expect((await api.currentUser(customer.token)).status()).toBe(401);
  });

  for (const { label, token } of [
    { label: 'without a token', token: undefined },
    { label: 'with an invalid token', token: 'invalid.token.123' },
  ]) {
    test(`user data ${label} returns 401`, async ({ api }) => {
      expect((await api.currentUser(token)).status()).toBe(401);
    });
  }
});

test.describe('API - User registration', { tag: '@regression' }, () => {
  test(
    'registration returns the submitted data and never the password',
    { tag: '@smoke' },
    async ({ api, customer }) => {
      const response = await api.currentUser(customer.token);
      const body = await response.json();

      expect(userSchema.parse(body)).toMatchObject({
        id: customer.id,
        email: customer.email,
        first_name: customer.first_name,
        last_name: customer.last_name,
      });
      expect(body).not.toHaveProperty('password');
    },
  );

  test('duplicate e-mail returns 409', async ({ api, customer }) => {
    const response = await api.register(buildRegistration({ email: customer.email }));

    expect(response.status()).toBe(409);
    expect((await response.json()).email).toContain(
      'A customer with this email address already exists.',
    );
  });

  // Data-driven test: one case per rule, always with a single invalid field.
  const invalidCases = [
    { label: 'missing first name', field: 'first_name', data: { first_name: undefined } },
    { label: 'missing e-mail', field: 'email', data: { email: undefined } },
    { label: 'short password', field: 'password', data: { password: 'Ab1#' } },
    {
      label: 'password without a symbol',
      field: 'password',
      data: { password: 'PasswordNoSymbol839' },
    },
    { label: '17-year-old customer', field: 'dob', data: { dob: birthDateForAge(17) } },
    { label: '21-letter last name', field: 'last_name', data: { last_name: 'a'.repeat(21) } },
  ];

  for (const { label, field, data } of invalidCases) {
    test(`registration with ${label} returns 422`, async ({ api }) => {
      const response = await api.register({ ...buildRegistration(), ...data });

      expect(response.status()).toBe(422);
      expect(await response.json()).toHaveProperty(field);
    });
  }

  test('customer who has just turned 18 is accepted (boundary value)', async ({
    createCustomer,
  }) => {
    const customer = await createCustomer({ dob: birthDateForAge(18) });

    expect(customer.id).toBeTruthy();
  });

  test('the new password works and the old one stops working', async ({ api, customer }) => {
    const newPassword = buildPassword();

    const change = await api.changePassword(customer.token, customer.password, newPassword);

    expect(change.status()).toBe(200);
    expect((await api.login(customer.email, customer.password)).status()).toBe(401);
    expect((await api.login(customer.email, newPassword)).status()).toBe(200);
  });
});

test.describe('API - User permissions', { tag: '@regression' }, () => {
  test('administrator lists customers', async ({ api, adminToken }) => {
    const response = await api.listUsers(adminToken);

    expect(response.status()).toBe(200);
    pageOf(userSchema).parse(await response.json());
  });

  test('regular customer gets 403 when listing users', async ({ api, customer }) => {
    expect((await api.listUsers(customer.token)).status()).toBe(403);
  });

  test('regular customer cannot delete another user', async ({ api, createCustomer }) => {
    const [attacker, victim] = [await createCustomer(), await createCustomer()];

    expect((await api.deleteUser(victim.id, attacker.token)).status()).toBe(403);
    expect((await api.login(victim.email, victim.password)).status()).toBe(200);
  });

  test('administrator deletes a user, who can no longer sign in', async ({ api, adminToken }) => {
    const data = buildRegistration();
    const { id } = await api.registerUser(data);

    expect((await api.deleteUser(id, adminToken)).status()).toBe(204);
    expect((await api.login(data.email, data.password)).status()).toBe(401);
  });

  test('administrator account set in .env is valid', async ({ api }) => {
    expect((await api.login(env.admin.email, env.admin.password)).status()).toBe(200);
  });
});
