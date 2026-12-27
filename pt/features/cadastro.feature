# language: pt
@regression @cadastro
Funcionalidade: Cadastro de clientes

  @smoke
  Cenário: Cadastrar um novo cliente com sucesso
    Dado que estou na página de cadastro
    Quando preencho o cadastro com dados válidos
    E envio o cadastro
    Então devo ser levado para a página de login
    E devo conseguir entrar com o novo cadastro

  Cenário: Endereço é completado a partir do CEP
    Dado que estou na página de cadastro
    Quando preencho o cadastro com dados válidos
    Então rua, cidade e estado devem ser preenchidos automaticamente

  Cenário: Não permitir e-mail já cadastrado
    Dado que existe um cliente cadastrado
    E que estou na página de cadastro
    Quando preencho o cadastro com o e-mail desse cliente
    E envio o cadastro
    Então devo visualizar o erro de cadastro "A customer with this email address already exists."

  Cenário: Não permitir cadastro de menor de idade
    Dado que estou na página de cadastro
    Quando preencho o cadastro com idade de 17 anos
    E envio o cadastro
    Então devo visualizar o erro de cadastro "Customer must be 18 years old."

  Cenário: Campos obrigatórios do cadastro
    Dado que estou na página de cadastro
    Quando envio o cadastro
    Então devo visualizar as mensagens de campo obrigatório:
      | campo        | mensagem                  |
      | first-name   | First name is required    |
      | last-name    | Last name is required     |
      | dob          | Date of Birth is required |
      | country      | Country is required       |
      | postal_code  | Postcode is required      |
      | house_number | House number is required  |
      | street       | Street is required        |
      | city         | City is required          |
      | state        | State is required         |
      | phone        | Phone is required         |
      | email        | Email is required         |
      | password     | Password is required      |
