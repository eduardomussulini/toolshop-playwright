@regression @checkout
Feature: Checkout

  @smoke
  Scenario: Signed-in customer pays on delivery
    Given there is a registered customer
    And I am signed in
    And I am on the page of an available product
    When I add 1 unit to the cart
    And I go to checkout as a signed-in customer
    And I enter the billing address
    And I pay with "cash-on-delivery"
    Then I should get the invoice number
    And the invoice should be listed in the customer's account

  Scenario Outline: Signed-in customer pays with <method>
    Given there is a registered customer
    And I am signed in
    And I have 1 eco-friendly and 1 regular units in the cart
    When I go to checkout as a signed-in customer
    And I enter the billing address
    And I pay with "<method>"
    Then I should get the invoice number

    Examples:
      | method            |
      | bank-transfer     |
      | credit-card       |
      | buy-now-pay-later |
      | gift-card         |

  @smoke
  Scenario: Guest buys without creating an account
    Given I have 1 eco-friendly and 0 regular units in the cart
    When I go to checkout as a guest
    And I enter the billing address
    And I pay with "credit-card"
    Then I should get the invoice number

  Scenario Outline: Invalid card data blocks the payment - <case>
    Given I have 1 eco-friendly and 0 regular units in the cart
    And I have reached the payment step as a guest
    When I fill in the card with "<field>" set to "<value>"
    Then I should see the payment error "<message>"
    And I should not be able to complete the payment

    Examples:
      | case              | field              | value   | message                               |
      | incomplete number | credit_card_number | 1234    | Invalid card number format.           |
      | past expiry date  | expiration_date    | 01/2020 | Expiration date must be in the future |
      | unknown month     | expiration_date    | 13/2040 | Invalid date format. Use MM/YYYY.     |
      | short CVV         | cvv                | 12      | CVV must be 3 or 4 digits.            |

  Scenario: Card holder name with digits blocks the payment
    Given I have 1 eco-friendly and 0 regular units in the cart
    And I have reached the payment step as a guest
    When I fill in the card with "card_holder_name" set to "Ana 123"
    Then I should not be able to complete the payment

  # Known Toolshop bug (docs/FINDINGS.md, no. 8): the error box is displayed empty.
  # With @fail, the test is expected to fail. Once the site is fixed, it lets us know.
  @fail @known-bug
  Scenario: Card holder name with digits shows the reason for the error
    Given I have 1 eco-friendly and 0 regular units in the cart
    And I have reached the payment step as a guest
    When I fill in the card with "card_holder_name" set to "Ana 123"
    Then I should see the payment error "Only letters and spaces are allowed."
