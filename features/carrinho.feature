@regression @carrinho
Feature: Carrinho de compras

  @smoke
  Scenario: Adicionar um produto ao carrinho
    Given que estou na página de um produto disponível
    When adiciono 2 unidades ao carrinho
    Then devo ver o aviso "Product added to shopping cart."
    And o menu deve indicar 2 itens no carrinho
    And o carrinho deve mostrar o produto com 2 unidades

  Scenario: Alterar a quantidade recalcula o total
    Given que tenho 1 unidade ecológica e 0 comum no carrinho
    When altero a quantidade do produto ecológico para 3
    Then o total do carrinho deve corresponder a 3 unidades ecológicas e 0 comum

  Scenario: Remover o único produto esvazia o carrinho
    Given que tenho 1 unidade ecológica e 0 comum no carrinho
    When removo o produto ecológico do carrinho
    Then devo ver o aviso "Product deleted."
    And o carrinho deve estar vazio

  # Análise de valor limite: a regra exige MAIS da metade das unidades ecológicas.
  Scenario Outline: Desconto ecológico de 5% - <caso>
    Given que tenho <eco> unidade ecológica e <comum> comum no carrinho
    Then o desconto ecológico <resultado> aparecer
    And o total do carrinho deve corresponder a <eco> unidades ecológicas e <comum> comum

    Examples:
      | caso               | eco | comum | resultado |
      | só ecológicos      | 1   | 0     | deve      |
      | acima da metade    | 2   | 1     | deve      |
      | exatamente metade  | 1   | 1     | não deve  |
      | abaixo da metade   | 1   | 2     | não deve  |

  Scenario Outline: Limites de quantidade na página do produto - <caso>
    Given que estou na página de um produto disponível
    When informo a quantidade <informada>
    Then a quantidade deve ficar em <esperada>

    Examples:
      | caso            | informada | esperada |
      | abaixo do mínimo | 0         | 1        |
      | mínimo          | 1         | 1        |
      | máximo          | 99        | 99       |
      | acima do máximo | 100       | 99       |
