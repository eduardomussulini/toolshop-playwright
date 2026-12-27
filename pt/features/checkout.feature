# language: pt
@regression @checkout
Funcionalidade: Finalização da compra

  @smoke
  Cenário: Cliente logado compra pagando na entrega
    Dado que existe um cliente cadastrado
    E que estou logado no sistema
    E que estou na página de um produto disponível
    Quando adiciono 1 unidade ao carrinho
    E sigo para o checkout como cliente logado
    E informo o endereço de cobrança
    E pago com "cash-on-delivery"
    Então devo receber o número da fatura
    E a fatura deve constar na conta do cliente

  Esquema do Cenário: Cliente logado compra pagando com <método>
    Dado que existe um cliente cadastrado
    E que estou logado no sistema
    E que tenho 1 unidade ecológica e 1 comum no carrinho
    Quando sigo para o checkout como cliente logado
    E informo o endereço de cobrança
    E pago com "<método>"
    Então devo receber o número da fatura

    Exemplos:
      | método            |
      | bank-transfer     |
      | credit-card       |
      | buy-now-pay-later |
      | gift-card         |

  @smoke
  Cenário: Convidado compra sem criar conta
    Dado que tenho 1 unidade ecológica e 0 comum no carrinho
    Quando sigo para o checkout como convidado
    E informo o endereço de cobrança
    E pago com "credit-card"
    Então devo receber o número da fatura

  Esquema do Cenário: Dados inválidos de cartão impedem o pagamento - <caso>
    Dado que tenho 1 unidade ecológica e 0 comum no carrinho
    E que cheguei ao pagamento como convidado
    Quando preencho o cartão com "<campo>" igual a "<valor>"
    Então devo ver o erro de pagamento "<mensagem>"
    E não devo conseguir finalizar o pagamento

    Exemplos:
      | caso                 | campo              | valor     | mensagem                              |
      | número incompleto    | credit_card_number | 1234      | Invalid card number format.           |
      | validade no passado  | expiration_date    | 01/2020   | Expiration date must be in the future |
      | mês inexistente      | expiration_date    | 13/2040   | Invalid date format. Use MM/YYYY.     |
      | CVV curto            | cvv                | 12        | CVV must be 3 or 4 digits.            |

  Cenário: Nome com números no cartão impede o pagamento
    Dado que tenho 1 unidade ecológica e 0 comum no carrinho
    E que cheguei ao pagamento como convidado
    Quando preencho o cartão com "card_holder_name" igual a "Ana 123"
    Então não devo conseguir finalizar o pagamento

  # Bug conhecido do Toolshop (docs/ACHADOS.md, nº 8): a caixa de erro aparece vazia.
  # Com @fail, o teste é esperado falhar. Quando o site corrigir, ele avisa.
  @fail @known-bug
  Cenário: Nome com números no cartão mostra o motivo do erro
    Dado que tenho 1 unidade ecológica e 0 comum no carrinho
    E que cheguei ao pagamento como convidado
    Quando preencho o cartão com "card_holder_name" igual a "Ana 123"
    Então devo ver o erro de pagamento "Only letters and spaces are allowed."
