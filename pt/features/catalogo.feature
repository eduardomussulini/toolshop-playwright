# language: pt
@regression @catalogo
Funcionalidade: Catálogo de produtos

  Contexto:
    Dado que estou na página inicial

  @smoke
  Cenário: Buscar um produto pelo nome
    Quando busco por "Hammer"
    Então todos os produtos exibidos devem conter "Hammer" no nome

  Cenário: Busca sem resultados
    Quando busco por "produtoinexistente"
    Então devo ver o aviso de que nenhum produto foi encontrado

  Cenário: Limpar a busca volta para a vitrine
    Quando busco por "Hammer"
    E limpo a busca
    Então devo ver a vitrine de produtos

  Esquema do Cenário: Ordenar produtos por preço - <opção>
    Quando ordeno os produtos por "<opção>"
    Então os preços devem estar em ordem "<ordem>"

    Exemplos:
      | opção              | ordem       |
      | Price (Low - High) | crescente   |
      | Price (High - Low) | decrescente |

  Cenário: Filtrar produtos por marca
    Quando filtro os produtos por "MightyCraft Hardware"
    E abro o primeiro produto
    Então o produto deve ser da marca "MightyCraft Hardware"

  Cenário: Filtrar produtos por categoria
    Quando filtro os produtos por "Pliers"
    E abro o primeiro produto
    Então o produto deve ser da categoria "Pliers"

  Cenário: Filtrar somente produtos ecológicos
    Quando filtro somente produtos ecológicos
    Então todos os produtos exibidos devem ter o selo ecológico

  Cenário: Navegar entre as páginas do catálogo
    Quando vou para a página 2 do catálogo
    Então devo ver produtos diferentes dos da primeira página
