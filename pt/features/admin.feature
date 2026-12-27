# language: pt
@regression @admin
Funcionalidade: Área administrativa

  @smoke
  Cenário: Administrador acessa o dashboard
    Dado que estou na página de login
    Quando entro como administrador
    Então devo ver o dashboard administrativo

  Cenário: Administrador encontra um produto
    Dado que estou na página de login
    Quando entro como administrador
    E busco na administração por um produto do catálogo
    Então devo ver esse produto na lista da administração

  Cenário: Cliente comum não acessa a administração
    Dado que existe um cliente cadastrado
    E que estou logado no sistema
    Quando tento abrir o dashboard administrativo
    Então devo ser levado para a página de login
