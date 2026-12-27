@regression @login
Feature: Login de clientes

  @smoke
  Scenario: Realizar login com sucesso
    Given que existe um cliente cadastrado
    And que estou na página de login
    When informo o e-mail e a senha do cliente
    Then devo acessar a página Minha conta
    And devo ver o nome do cliente no menu

  Scenario: Login com senha incorreta
    Given que existe um cliente cadastrado
    And que estou na página de login
    When informo o e-mail do cliente e uma senha incorreta
    Then devo visualizar o erro de login "Invalid email or password"

  Scenario: Login com e-mail não cadastrado
    Given que estou na página de login
    When informo um e-mail que não existe
    Then devo visualizar o erro de login "Invalid email or password"

  Scenario: Bloqueio da conta após três senhas incorretas
    Given que existe um cliente cadastrado
    And que estou na página de login
    When erro a senha do cliente 3 vezes seguidas
    And informo o e-mail e a senha do cliente
    Then devo visualizar o erro de login "Account locked, too many failed attempts"

  Scenario Outline: Campos do login são validados - <caso>
    Given que estou na página de login
    When tento entrar com e-mail "<email>" e senha "<senha>"
    Then devo visualizar no campo "<campo>" do login a mensagem "<mensagem>"

    Examples:
      | caso            | email           | senha     | campo    | mensagem                   |
      | e-mail vazio    |                 | Senha123! | email    | Email is required          |
      | e-mail inválido | qa-sem-arroba   | Senha123! | email    | Email format is invalid    |
      | senha vazia     | qa@example.com  |           | password | Password is required       |
      | senha curta     | qa@example.com  | ab        | password | Password length is invalid |

  @smoke
  Scenario: Sair do sistema
    Given que existe um cliente cadastrado
    And que estou logado no sistema
    When saio do sistema
    Then devo ver a opção de entrar no menu

  Scenario: Área do cliente exige login
    When acesso a página Minha conta sem estar logado
    Then devo ser levado para a página de login
