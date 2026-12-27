@regression @favoritos
Feature: Produtos favoritos

  Scenario: Adicionar e remover um favorito
    Given que existe um cliente cadastrado
    And que estou logado no sistema
    And que estou na página de um produto disponível
    When adiciono o produto aos favoritos
    Then devo ver o aviso "Product added to your favorites list."
    And o produto deve aparecer nos meus favoritos
    When removo o produto dos favoritos
    Then o produto não deve aparecer nos meus favoritos

  Scenario: Não duplicar um favorito
    Given que existe um cliente cadastrado
    And que estou logado no sistema
    And que o produto já está nos meus favoritos
    When adiciono o produto aos favoritos
    Then devo ver o aviso "Product already in your favorites list."

  Scenario: Visitante não pode favoritar
    Given que estou na página de um produto disponível
    When adiciono o produto aos favoritos
    Then devo ver o aviso "Unauthorized, can not add product to your favorite list."
