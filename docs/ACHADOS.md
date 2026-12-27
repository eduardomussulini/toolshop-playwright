# Achados para confirmar

[🇺🇸 Read in English](FINDINGS.md)

Pontos encontrados lendo o código-fonte público do Toolshop (análise estática). O nº 8 foi confirmado durante a execução dos testes. **Os demais ainda não foram reproduzidos no site.** Antes de apresentar qualquer um como bug, reproduza, tire a evidência e preencha a coluna Situação.

| Nº  | Achado                                                                                               | Como reproduzir                                                  | Impacto provável                    | Situação                             |
| --- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------- | ------------------------------------ |
| 1   | No cadastro, a mensagem diz que a senha precisa de 6 caracteres, mas a regra exige 8                 | Cadastrar com senha de 7 caracteres e ler a mensagem do campo    | Cliente segue a mensagem e erra     | A confirmar                          |
| 2   | A API aceita criar e alterar marcas e produtos sem login; só a exclusão exige administrador          | `POST /brands` sem token (o teste de CRUD de marcas já faz isso) | Alto: qualquer um altera o cadastro | A confirmar                          |
| 3   | Se a criação da fatura falhar depois do pagamento validado, a tela não mostra erro nenhum            | Simular `POST /invoices` com status 500 e clicar em Confirm      | Cliente não sabe se comprou         | A confirmar                          |
| 4   | O botão de mostrar senha é só um ícone, sem nome para leitor de tela                                 | Rodar o axe na página de login (regra `button-name`)             | Barreira de acessibilidade          | A confirmar                          |
| 5   | O botão de remover item do carrinho é um link sem endereço e sem texto: não recebe foco pelo teclado | Navegar no carrinho com Tab                                      | Barreira de acessibilidade          | A confirmar                          |
| 6   | O chat aceita pedir até 999 unidades, mas o carrinho limita a 99                                     | Pedir 500 unidades pelo chat                                     | Regras divergentes                  | A confirmar                          |
| 7   | A API limita a mensagem de contato a 250 caracteres, mas o formulário não avisa nem impede           | Enviar mensagem com 251 caracteres pela tela                     | Cliente só descobre ao enviar       | A confirmar                          |
| 8   | Com números no nome do titular do cartão, a caixa de erro aparece vazia, sem explicar o problema     | Pagar com cartão usando o nome "Ana 123"                         | Cliente não sabe o que corrigir     | **Confirmado** no site em 27/12/2026 |

Por ser um site de treino, parte disso pode ser intencional. Vale dizer isso na entrevista.
