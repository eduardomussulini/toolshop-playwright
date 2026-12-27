# language: pt
@regression @carrinho
Funcionalidade: Carrinho de compras

  @smoke
  Cenário: Adicionar um produto ao carrinho
    Dado que estou na página de um produto disponível
    Quando adiciono 2 unidades ao carrinho
    Então devo ver o aviso "Product added to shopping cart."
    E o menu deve indicar 2 itens no carrinho
    E o carrinho deve mostrar o produto com 2 unidades

  Cenário: Alterar a quantidade recalcula o total
    Dado que tenho 1 unidade ecológica e 0 comum no carrinho
    Quando altero a quantidade do produto ecológico para 3
    Então o total do carrinho deve corresponder a 3 unidades ecológicas e 0 comum

  Cenário: Remover o único produto esvazia o carrinho
    Dado que tenho 1 unidade ecológica e 0 comum no carrinho
    Quando removo o produto ecológico do carrinho
    Então devo ver o aviso "Product deleted."
    E o carrinho deve estar vazio

  # Análise de valor limite: a regra exige MAIS da metade das unidades ecológicas.
  Esquema do Cenário: Desconto ecológico de 5% - <caso>
    Dado que tenho <eco> unidade ecológica e <comum> comum no carrinho
    Então o desconto ecológico <resultado> aparecer
    E o total do carrinho deve corresponder a <eco> unidades ecológicas e <comum> comum

    Exemplos:
      | caso               | eco | comum | resultado |
      | só ecológicos      | 1   | 0     | deve      |
      | acima da metade    | 2   | 1     | deve      |
      | exatamente metade  | 1   | 1     | não deve  |
      | abaixo da metade   | 1   | 2     | não deve  |

  Esquema do Cenário: Limites de quantidade na página do produto - <caso>
    Dado que estou na página de um produto disponível
    Quando informo a quantidade <informada>
    Então a quantidade deve ficar em <esperada>

    Exemplos:
      | caso            | informada | esperada |
      | abaixo do mínimo | 0         | 1        |
      | mínimo          | 1         | 1        |
      | máximo          | 99        | 99       |
      | acima do máximo | 100       | 99       |
