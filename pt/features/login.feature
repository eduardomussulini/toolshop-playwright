# language: pt
@regression @login
Funcionalidade: Login de clientes

  @smoke
  Cenário: Realizar login com sucesso
    Dado que existe um cliente cadastrado
    E que estou na página de login
    Quando informo o e-mail e a senha do cliente
    Então devo acessar a página Minha conta
    E devo ver o nome do cliente no menu

  Cenário: Login com senha incorreta
    Dado que existe um cliente cadastrado
    E que estou na página de login
    Quando informo o e-mail do cliente e uma senha incorreta
    Então devo visualizar o erro de login "Invalid email or password"

  Cenário: Login com e-mail não cadastrado
    Dado que estou na página de login
    Quando informo um e-mail que não existe
    Então devo visualizar o erro de login "Invalid email or password"

  Cenário: Bloqueio da conta após três senhas incorretas
    Dado que existe um cliente cadastrado
    E que estou na página de login
    Quando erro a senha do cliente 3 vezes seguidas
    E informo o e-mail e a senha do cliente
    Então devo visualizar o erro de login "Account locked, too many failed attempts"

  Esquema do Cenário: Campos do login são validados - <caso>
    Dado que estou na página de login
    Quando tento entrar com e-mail "<email>" e senha "<senha>"
    Então devo visualizar no campo "<campo>" do login a mensagem "<mensagem>"

    Exemplos:
      | caso            | email           | senha     | campo    | mensagem                   |
      | e-mail vazio    |                 | Senha123! | email    | Email is required          |
      | e-mail inválido | qa-sem-arroba   | Senha123! | email    | Email format is invalid    |
      | senha vazia     | qa@example.com  |           | password | Password is required       |
      | senha curta     | qa@example.com  | ab        | password | Password length is invalid |

  @smoke
  Cenário: Sair do sistema
    Dado que existe um cliente cadastrado
    E que estou logado no sistema
    Quando saio do sistema
    Então devo ver a opção de entrar no menu

  Cenário: Área do cliente exige login
    Quando acesso a página Minha conta sem estar logado
    Então devo ser levado para a página de login
