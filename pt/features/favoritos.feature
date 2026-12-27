# language: pt
@regression @favoritos
Funcionalidade: Produtos favoritos

  Cenário: Adicionar e remover um favorito
    Dado que existe um cliente cadastrado
    E que estou logado no sistema
    E que estou na página de um produto disponível
    Quando adiciono o produto aos favoritos
    Então devo ver o aviso "Product added to your favorites list."
    E o produto deve aparecer nos meus favoritos
    Quando removo o produto dos favoritos
    Então o produto não deve aparecer nos meus favoritos

  Cenário: Não duplicar um favorito
    Dado que existe um cliente cadastrado
    E que estou logado no sistema
    E que o produto já está nos meus favoritos
    Quando adiciono o produto aos favoritos
    Então devo ver o aviso "Product already in your favorites list."

  Cenário: Visitante não pode favoritar
    Dado que estou na página de um produto disponível
    Quando adiciono o produto aos favoritos
    Então devo ver o aviso "Unauthorized, can not add product to your favorite list."
