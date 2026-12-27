import { gerarCadastro, gerarSenha, nascimentoComIdade } from '../../src/data/usuarios';
import { expect, test } from '../../src/fixtures';
import { paginaDe, tokenSchema, usuarioSchema } from '../../src/schemas';
import { env } from '../../src/utils/env';

test.describe('API - Autenticação', { tag: '@regression' }, () => {
  test(
    'login válido devolve um token no formato do contrato',
    { tag: '@smoke' },
    async ({ api, cliente }) => {
      const resposta = await api.login(cliente.email, cliente.password);

      expect(resposta.status()).toBe(200);
      tokenSchema.parse(await resposta.json());
    },
  );

  test('senha incorreta devolve 401', async ({ api, cliente }) => {
    const resposta = await api.login(cliente.email, gerarSenha());

    expect(resposta.status()).toBe(401);
    expect(await resposta.json()).toEqual({ error: 'Unauthorized' });
  });

  test('conta é bloqueada (423) após três erros, mesmo com a senha certa', async ({
    api,
    cliente,
  }) => {
    for (let i = 0; i < 3; i++) {
      expect((await api.login(cliente.email, gerarSenha())).status()).toBe(401);
    }

    const resposta = await api.login(cliente.email, cliente.password);

    expect(resposta.status()).toBe(423);
    expect((await resposta.json()).error).toContain('Account locked');
  });

  test('token deixa de valer depois do logout', async ({ api, cliente }) => {
    expect((await api.usuarioLogado(cliente.token)).status()).toBe(200);

    expect((await api.sair(cliente.token)).status()).toBe(200);

    expect((await api.usuarioLogado(cliente.token)).status()).toBe(401);
  });

  for (const { caso, token } of [
    { caso: 'sem token', token: undefined },
    { caso: 'com token inválido', token: 'token.invalido.123' },
  ]) {
    test(`dados do usuário ${caso} devolve 401`, async ({ api }) => {
      expect((await api.usuarioLogado(token)).status()).toBe(401);
    });
  }
});

test.describe('API - Cadastro de usuários', { tag: '@regression' }, () => {
  test(
    'cadastro devolve os dados enviados e nunca a senha',
    { tag: '@smoke' },
    async ({ api, cliente }) => {
      const resposta = await api.usuarioLogado(cliente.token);
      const corpo = await resposta.json();

      expect(usuarioSchema.parse(corpo)).toMatchObject({
        id: cliente.id,
        email: cliente.email,
        first_name: cliente.first_name,
        last_name: cliente.last_name,
      });
      expect(corpo).not.toHaveProperty('password');
    },
  );

  test('e-mail repetido devolve 409', async ({ api, cliente }) => {
    const resposta = await api.cadastrar(gerarCadastro({ email: cliente.email }));

    expect(resposta.status()).toBe(409);
    expect((await resposta.json()).email).toContain(
      'A customer with this email address already exists.',
    );
  });

  // Teste orientado a dados: um caso por regra, sempre com um único campo inválido.
  const invalidos = [
    { caso: 'nome ausente', campo: 'first_name', dados: { first_name: undefined } },
    { caso: 'e-mail ausente', campo: 'email', dados: { email: undefined } },
    { caso: 'senha curta', campo: 'password', dados: { password: 'Ab1#' } },
    { caso: 'senha sem símbolo', campo: 'password', dados: { password: 'SenhaSemSimbolo839' } },
    { caso: 'cliente com 17 anos', campo: 'dob', dados: { dob: nascimentoComIdade(17) } },
    { caso: 'sobrenome com 21 letras', campo: 'last_name', dados: { last_name: 'a'.repeat(21) } },
  ];

  for (const { caso, campo, dados } of invalidos) {
    test(`cadastro com ${caso} devolve 422`, async ({ api }) => {
      const resposta = await api.cadastrar({ ...gerarCadastro(), ...dados });

      expect(resposta.status()).toBe(422);
      expect(await resposta.json()).toHaveProperty(campo);
    });
  }

  test('cliente com 18 anos completos é aceito (valor limite)', async ({ criarCliente }) => {
    const cliente = await criarCliente({ dob: nascimentoComIdade(18) });

    expect(cliente.id).toBeTruthy();
  });

  test('senha alterada passa a valer e a antiga deixa de valer', async ({ api, cliente }) => {
    const novaSenha = gerarSenha();

    const troca = await api.alterarSenha(cliente.token, cliente.password, novaSenha);

    expect(troca.status()).toBe(200);
    expect((await api.login(cliente.email, cliente.password)).status()).toBe(401);
    expect((await api.login(cliente.email, novaSenha)).status()).toBe(200);
  });
});

test.describe('API - Permissões de usuários', { tag: '@regression' }, () => {
  test('administrador lista clientes', async ({ api, tokenAdmin }) => {
    const resposta = await api.listarUsuarios(tokenAdmin);

    expect(resposta.status()).toBe(200);
    paginaDe(usuarioSchema).parse(await resposta.json());
  });

  test('cliente comum recebe 403 ao listar usuários', async ({ api, cliente }) => {
    expect((await api.listarUsuarios(cliente.token)).status()).toBe(403);
  });

  test('cliente comum não exclui outro usuário', async ({ api, criarCliente }) => {
    const [atacante, vitima] = [await criarCliente(), await criarCliente()];

    expect((await api.excluirUsuario(vitima.id, atacante.token)).status()).toBe(403);
    expect((await api.login(vitima.email, vitima.password)).status()).toBe(200);
  });

  test('administrador exclui um usuário, que não consegue mais entrar', async ({
    api,
    tokenAdmin,
  }) => {
    const dados = gerarCadastro();
    const { id } = await api.cadastrarUsuario(dados);

    expect((await api.excluirUsuario(id, tokenAdmin)).status()).toBe(204);
    expect((await api.login(dados.email, dados.password)).status()).toBe(401);
  });

  test('conta de administrador configurada no .env é válida', async ({ api }) => {
    expect((await api.login(env.admin.email, env.admin.password)).status()).toBe(200);
  });
});
