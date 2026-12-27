@regression @navegacao
Feature: Navegação pelo menu superior

  Background:
    Given que estou na página inicial

  Scenario Outline: Acessar a categoria <categoria> pelo menu
    When acesso a categoria "<categoria>" pelo menu
    Then devo ver o título da página "<título>"

    Examples:
      | categoria   | título                |
      | Hand Tools  | Category: Hand Tools  |
      | Power Tools | Category: Power Tools |
      | Other       | Category: Other       |
      | Rentals     | Rentals               |

  Scenario Outline: Trocar o idioma do site para <idioma>
    When troco o idioma para "<idioma>"
    Then a opção de entrar deve aparecer como "<texto>"

    Examples:
      | idioma | texto          |
      | ES     | Iniciar sesión |
      | FR     | Se connecter   |
      | DE     | Einloggen      |
