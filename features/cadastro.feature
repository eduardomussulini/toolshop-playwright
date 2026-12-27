@regression @cadastro
Feature: Cadastro de clientes

  @smoke
  Scenario: Cadastrar um novo cliente com sucesso
    Given que estou na página de cadastro
    When preencho o cadastro com dados válidos
    And envio o cadastro
    Then devo ser levado para a página de login
    And devo conseguir entrar com o novo cadastro

  Scenario: Endereço é completado a partir do CEP
    Given que estou na página de cadastro
    When preencho o cadastro com dados válidos
    Then rua, cidade e estado devem ser preenchidos automaticamente

  Scenario: Não permitir e-mail já cadastrado
    Given que existe um cliente cadastrado
    And que estou na página de cadastro
    When preencho o cadastro com o e-mail desse cliente
    And envio o cadastro
    Then devo visualizar o erro de cadastro "A customer with this email address already exists."

  Scenario: Não permitir cadastro de menor de idade
    Given que estou na página de cadastro
    When preencho o cadastro com idade de 17 anos
    And envio o cadastro
    Then devo visualizar o erro de cadastro "Customer must be 18 years old."

  Scenario: Campos obrigatórios do cadastro
    Given que estou na página de cadastro
    When envio o cadastro
    Then devo visualizar as mensagens de campo obrigatório:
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
