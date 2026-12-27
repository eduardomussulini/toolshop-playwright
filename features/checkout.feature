@regression @checkout
Feature: Finalização da compra

  @smoke
  Scenario: Cliente logado compra pagando na entrega
    Given que existe um cliente cadastrado
    And que estou logado no sistema
    And que estou na página de um produto disponível
    When adiciono 1 unidade ao carrinho
    And sigo para o checkout como cliente logado
    And informo o endereço de cobrança
    And pago com "cash-on-delivery"
    Then devo receber o número da fatura
    And a fatura deve constar na conta do cliente

  Scenario Outline: Cliente logado compra pagando com <método>
    Given que existe um cliente cadastrado
    And que estou logado no sistema
    And que tenho 1 unidade ecológica e 1 comum no carrinho
    When sigo para o checkout como cliente logado
    And informo o endereço de cobrança
    And pago com "<método>"
    Then devo receber o número da fatura

    Examples:
      | método            |
      | bank-transfer     |
      | credit-card       |
      | buy-now-pay-later |
      | gift-card         |

  @smoke
  Scenario: Convidado compra sem criar conta
    Given que tenho 1 unidade ecológica e 0 comum no carrinho
    When sigo para o checkout como convidado
    And informo o endereço de cobrança
    And pago com "credit-card"
    Then devo receber o número da fatura

  Scenario Outline: Dados inválidos de cartão impedem o pagamento - <caso>
    Given que tenho 1 unidade ecológica e 0 comum no carrinho
    And que cheguei ao pagamento como convidado
    When preencho o cartão com "<campo>" igual a "<valor>"
    Then devo ver o erro de pagamento "<mensagem>"
    And não devo conseguir finalizar o pagamento

    Examples:
      | caso                 | campo              | valor     | mensagem                              |
      | número incompleto    | credit_card_number | 1234      | Invalid card number format.           |
      | validade no passado  | expiration_date    | 01/2020   | Expiration date must be in the future |
      | mês inexistente      | expiration_date    | 13/2040   | Invalid date format. Use MM/YYYY.     |
      | CVV curto            | cvv                | 12        | CVV must be 3 or 4 digits.            |
      | nome com números     | card_holder_name   | Ana 123   | Only letters and spaces are allowed.  |
