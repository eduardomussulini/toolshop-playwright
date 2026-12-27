@regression @contato
Feature: Formulário de contato

  Background:
    Given que estou na página de contato

  @smoke
  Scenario: Enviar uma mensagem com sucesso
    When preencho o contato com dados válidos
    And envio a mensagem
    Then devo ver a confirmação de envio

  Scenario: Enviar uma mensagem com anexo de texto vazio
    When preencho o contato com dados válidos
    And anexo o arquivo "anexo.txt" do tipo "text/plain"
    And envio a mensagem
    Then devo ver a confirmação de envio

  Scenario: Recusar anexo que não é texto
    When preencho o contato com dados válidos
    And anexo o arquivo "foto.png" do tipo "image/png"
    And envio a mensagem
    Then devo ver no campo "attachment" do contato a mensagem "File should have a txt extension."

  Scenario Outline: Tamanho mínimo da mensagem - <tamanho> caracteres
    When preencho o contato com uma mensagem de <tamanho> caracteres
    And envio a mensagem
    Then devo ver no campo "message" do contato a mensagem "<mensagem>"

    Examples:
      | tamanho | mensagem                                 |
      | 0       | Message is required                      |
      | 49      | Message must be minimal 50 characters    |

  Scenario: Mensagem com exatamente 50 caracteres é aceita
    When preencho o contato com uma mensagem de 50 caracteres
    And envio a mensagem
    Then devo ver a confirmação de envio
