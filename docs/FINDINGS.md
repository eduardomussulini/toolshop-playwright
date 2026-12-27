# Findings to confirm

[🇧🇷 Ler em português](ACHADOS.md)

Issues found by reading Toolshop's public source code (static analysis). No. 8 was confirmed while running the tests. **The others have not been reproduced on the site yet.** Before reporting any of them as a bug, reproduce it, collect evidence and update the Status column.

| No. | Finding                                                                                                               | How to reproduce                                                     | Likely impact                               | Status                                  |
| --- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------- |
| 1   | On registration, the message says the password needs 6 characters, but the rule requires 8                            | Register with a 7-character password and read the field message      | Customers follow the message and still fail | To confirm                              |
| 2   | The API accepts creating and changing brands and products without signing in; only deletion requires an administrator | `POST /brands` without a token (the brand CRUD test already does it) | High: anyone can change the catalog         | To confirm                              |
| 3   | If creating the invoice fails after the payment is validated, the page shows no error                                 | Mock `POST /invoices` with status 500 and click Confirm              | Customers do not know whether they bought   | To confirm                              |
| 4   | The "show password" button is only an icon, with no name for screen readers                                           | Run axe on the login page (`button-name` rule)                       | Accessibility barrier                       | To confirm                              |
| 5   | The button that removes a cart item is a link with no address and no text: it cannot be focused with the keyboard     | Move through the cart with Tab                                       | Accessibility barrier                       | To confirm                              |
| 6   | The chat accepts orders of up to 999 units, but the cart is limited to 99                                             | Order 500 units through the chat                                     | Conflicting rules                           | To confirm                              |
| 7   | The API limits the contact message to 250 characters, but the form neither warns nor prevents it                      | Send a 251-character message through the page                        | Customers find out only after submitting    | To confirm                              |
| 8   | With digits in the card holder name, the error box is displayed empty, with no explanation                            | Pay by card using the name "Ana 123"                                 | Customers do not know what to fix           | **Confirmed** on the site on 2026-12-27 |

Since this is a practice site, some of these may be intentional.
