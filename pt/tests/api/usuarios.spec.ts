import { buildRegistration, buildPassword, birthDateForAge } from '../../../src/data/users';
import { expect, test } from '../../../src/fixtures';
import { pageOf, tokenSchema, userSchema } from '../../../src/schemas';
import { env } from '../../../src/utils/env';

test.describe('API - Autenticação', { tag: '@regression' }, () => {
  test(
    'login válido devolve um token no formato do contrato',
    { tag: '@smoke' },
    async ({ api, customer }) => {
      const response = await api.login(customer.email, customer.password);

      expect(response.status()).toBe(200);
      tokenSchema.parse(await response.json());
    },
  );

  test('senha incorreta devolve 401', async ({ api, customer }) => {
    const response = await api.login(customer.email, buildPassword());

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: 'Unauthorized' });
  });

  test('conta é bloqueada (423) após três erros, mesmo com a senha certa', async ({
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

  test('token deixa de valer depois do logout', async ({ api, customer }) => {
    expect((await api.currentUser(customer.token)).status()).toBe(200);

    expect((await api.signOut(customer.token)).status()).toBe(200);

    expect((await api.currentUser(customer.token)).status()).toBe(401);
  });

  for (const { label, token } of [
    { label: 'sem token', token: undefined },
    { label: 'com token inválido', token: 'token.invalido.123' },
  ]) {
    test(`dados do usuário ${label} devolve 401`, async ({ api }) => {
      expect((await api.currentUser(token)).status()).toBe(401);
    });
  }
});

test.describe('API - Cadastro de usuários', { tag: '@regression' }, () => {
  test(
    'cadastro devolve os dados enviados e nunca a senha',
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

  test('e-mail repetido devolve 409', async ({ api, customer }) => {
    const response = await api.register(buildRegistration({ email: customer.email }));

    expect(response.status()).toBe(409);
    expect((await response.json()).email).toContain(
      'A customer with this email address already exists.',
    );
  });

  // Teste orientado a dados: um caso por regra, sempre com um único campo inválido.
  const invalidCases = [
    { label: 'nome ausente', field: 'first_name', data: { first_name: undefined } },
    { label: 'e-mail ausente', field: 'email', data: { email: undefined } },
    { label: 'senha curta', field: 'password', data: { password: 'Ab1#' } },
    { label: 'senha sem símbolo', field: 'password', data: { password: 'SenhaSemSimbolo839' } },
    { label: 'cliente com 17 anos', field: 'dob', data: { dob: birthDateForAge(17) } },
    { label: 'sobrenome com 21 letras', field: 'last_name', data: { last_name: 'a'.repeat(21) } },
  ];

  for (const { label, field, data } of invalidCases) {
    test(`cadastro com ${label} devolve 422`, async ({ api }) => {
      const response = await api.register({ ...buildRegistration(), ...data });

      expect(response.status()).toBe(422);
      expect(await response.json()).toHaveProperty(field);
    });
  }

  test('cliente com 18 anos completos é aceito (valor limite)', async ({ createCustomer }) => {
    const customer = await createCustomer({ dob: birthDateForAge(18) });

    expect(customer.id).toBeTruthy();
  });

  test('senha alterada passa a valer e a antiga deixa de valer', async ({ api, customer }) => {
    const newPassword = buildPassword();

    const change = await api.changePassword(customer.token, customer.password, newPassword);

    expect(change.status()).toBe(200);
    expect((await api.login(customer.email, customer.password)).status()).toBe(401);
    expect((await api.login(customer.email, newPassword)).status()).toBe(200);
  });
});

test.describe('API - Permissões de usuários', { tag: '@regression' }, () => {
  test('administrador lista clientes', async ({ api, adminToken }) => {
    const response = await api.listUsers(adminToken);

    expect(response.status()).toBe(200);
    pageOf(userSchema).parse(await response.json());
  });

  test('cliente comum recebe 403 ao listar usuários', async ({ api, customer }) => {
    expect((await api.listUsers(customer.token)).status()).toBe(403);
  });

  test('cliente comum não exclui outro usuário', async ({ api, createCustomer }) => {
    const [attacker, victim] = [await createCustomer(), await createCustomer()];

    expect((await api.deleteUser(victim.id, attacker.token)).status()).toBe(403);
    expect((await api.login(victim.email, victim.password)).status()).toBe(200);
  });

  test('administrador exclui um usuário, que não consegue mais entrar', async ({
    api,
    adminToken,
  }) => {
    const data = buildRegistration();
    const { id } = await api.registerUser(data);

    expect((await api.deleteUser(id, adminToken)).status()).toBe(204);
    expect((await api.login(data.email, data.password)).status()).toBe(401);
  });

  test('conta de administrador configurada no .env é válida', async ({ api }) => {
    expect((await api.login(env.admin.email, env.admin.password)).status()).toBe(200);
  });
});
