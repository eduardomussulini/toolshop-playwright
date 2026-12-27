@regression @admin
Feature: Área administrativa

  @smoke
  Scenario: Administrador acessa o dashboard
    Given que estou na página de login
    When entro como administrador
    Then devo ver o dashboard administrativo

  Scenario: Administrador encontra um produto
    Given que estou na página de login
    When entro como administrador
    And busco na administração por um produto do catálogo
    Then devo ver esse produto na lista da administração

  Scenario: Cliente comum não acessa a administração
    Given que existe um cliente cadastrado
    And que estou logado no sistema
    When tento abrir o dashboard administrativo
    Then devo ser levado para a página de login
