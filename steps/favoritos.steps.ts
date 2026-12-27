import { expect } from '../src/fixtures';
import { Given, Then, When } from './bdd';

Given(
  'que o produto já está nos meus favoritos',
  async ({ api, cliente, contexto, produtoPage }) => {
    contexto.produto = await api.produtoEcologico();
    const resposta = await api.favoritar(cliente.token, contexto.produto.id);
    expect(resposta.status()).toBe(201);
    await produtoPage.acessar(contexto.produto.id);
  },
);

When('adiciono o produto aos favoritos', async ({ produtoPage }) => {
  await produtoPage.favoritar();
});

When('removo o produto dos favoritos', async ({ minhaContaPage, contexto }) => {
  await minhaContaPage.removerFavorito(contexto.produto!.name);
});

Then('o produto deve aparecer nos meus favoritos', async ({ minhaContaPage, contexto }) => {
  await minhaContaPage.acessarFavoritos();
  await expect(minhaContaPage.favorito(contexto.produto!.name)).toBeVisible();
});

Then('o produto não deve aparecer nos meus favoritos', async ({ minhaContaPage, contexto }) => {
  await expect(minhaContaPage.favorito(contexto.produto!.name)).toHaveCount(0);
});
