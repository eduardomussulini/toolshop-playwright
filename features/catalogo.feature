@regression @catalogo
Feature: Catálogo de produtos

  Background:
    Given que estou na página inicial

  @smoke
  Scenario: Buscar um produto pelo nome
    When busco por "Hammer"
    Then todos os produtos exibidos devem conter "Hammer" no nome

  Scenario: Busca sem resultados
    When busco por "produtoinexistente"
    Then devo ver o aviso de que nenhum produto foi encontrado

  Scenario: Limpar a busca volta para a vitrine
    When busco por "Hammer"
    And limpo a busca
    Then devo ver a vitrine de produtos

  Scenario Outline: Ordenar produtos por preço - <opção>
    When ordeno os produtos por "<opção>"
    Then os preços devem estar em ordem "<ordem>"

    Examples:
      | opção              | ordem       |
      | Price (Low - High) | crescente   |
      | Price (High - Low) | decrescente |

  Scenario: Filtrar produtos por marca
    When filtro os produtos por "MightyCraft Hardware"
    And abro o primeiro produto
    Then o produto deve ser da marca "MightyCraft Hardware"

  Scenario: Filtrar produtos por categoria
    When filtro os produtos por "Pliers"
    And abro o primeiro produto
    Then o produto deve ser da categoria "Pliers"

  Scenario: Filtrar somente produtos ecológicos
    When filtro somente produtos ecológicos
    Then todos os produtos exibidos devem ter o selo ecológico

  Scenario: Navegar entre as páginas do catálogo
    When vou para a página 2 do catálogo
    Then devo ver produtos diferentes dos da primeira página
