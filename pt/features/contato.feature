# language: pt
@regression @contato
Funcionalidade: Formulário de contato

  Contexto:
    Dado que estou na página de contato

  @smoke
  Cenário: Enviar uma mensagem com sucesso
    Quando preencho o contato com dados válidos
    E envio a mensagem
    Então devo ver a confirmação de envio

  Cenário: Enviar uma mensagem com anexo de texto vazio
    Quando preencho o contato com dados válidos
    E anexo o arquivo "anexo.txt" do tipo "text/plain"
    E envio a mensagem
    Então devo ver a confirmação de envio

  Cenário: Recusar anexo que não é texto
    Quando preencho o contato com dados válidos
    E anexo o arquivo "foto.png" do tipo "image/png"
    E envio a mensagem
    Então devo ver no campo "attachment" do contato a mensagem "File should have a txt extension."

  Esquema do Cenário: Tamanho mínimo da mensagem - <tamanho> caracteres
    Quando preencho o contato com uma mensagem de <tamanho> caracteres
    E envio a mensagem
    Então devo ver no campo "message" do contato a mensagem "<mensagem>"

    Exemplos:
      | tamanho | mensagem                                 |
      | 0       | Message is required                      |
      | 49      | Message must be minimal 50 characters    |

  Cenário: Mensagem com exatamente 50 caracteres é aceita
    Quando preencho o contato com uma mensagem de 50 caracteres
    E envio a mensagem
    Então devo ver a confirmação de envio
