# language: pt
@regression @navegacao
Funcionalidade: Navegação pelo menu superior

  Contexto:
    Dado que estou na página inicial

  Esquema do Cenário: Acessar a categoria <categoria> pelo menu
    Quando acesso a categoria "<categoria>" pelo menu
    Então devo ver o título da página "<título>"

    Exemplos:
      | categoria   | título                |
      | Hand Tools  | Category: Hand Tools  |
      | Power Tools | Category: Power Tools |
      | Other       | Category: Other       |
      | Rentals     | Rentals               |

  Esquema do Cenário: Trocar o idioma do site para <idioma>
    Quando troco o idioma para "<idioma>"
    Então a opção de entrar deve aparecer como "<texto>"

    Exemplos:
      | idioma | texto          |
      | ES     | Iniciar sesión |
      | FR     | Se connecter   |
      | DE     | Einloggen      |
