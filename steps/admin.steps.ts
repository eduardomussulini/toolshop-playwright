import { expect } from '../src/fixtures';
import { env } from '../src/utils/env';
import { Then, When } from './bdd';

When('entro como administrador', async ({ loginPage, adminPage }) => {
  await loginPage.realizarLogin(env.admin.email, env.admin.password);
  await adminPage.validarDashboard();
});

When('busco na administração por um produto do catálogo', async ({ api, contexto, adminPage }) => {
  contexto.produto = await api.produtoComum();
  await adminPage.abrirProdutos();
  await adminPage.buscarProduto(contexto.produto.name);
});

When('tento abrir o dashboard administrativo', async ({ adminPage }) => {
  await adminPage.acessar();
});

Then('devo ver o dashboard administrativo', async ({ adminPage }) => {
  await adminPage.validarDashboard();
});

Then('devo ver esse produto na lista da administração', async ({ adminPage, contexto }) => {
  await expect(adminPage.linhaDoProduto(contexto.produto!.name)).toBeVisible();
});
