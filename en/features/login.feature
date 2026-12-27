@regression @login
Feature: Customer login

  @smoke
  Scenario: Sign in successfully
    Given there is a registered customer
    And I am on the login page
    When I enter the customer's e-mail and password
    Then I should see the My account page
    And I should see the customer's name in the menu

  Scenario: Sign in with a wrong password
    Given there is a registered customer
    And I am on the login page
    When I enter the customer's e-mail and a wrong password
    Then I should see the login error "Invalid email or password"

  Scenario: Sign in with an unknown e-mail
    Given I am on the login page
    When I enter an e-mail that does not exist
    Then I should see the login error "Invalid email or password"

  Scenario: Account is locked after three wrong passwords
    Given there is a registered customer
    And I am on the login page
    When I enter a wrong password 3 times in a row
    And I enter the customer's e-mail and password
    Then I should see the login error "Account locked, too many failed attempts"

  Scenario Outline: Login fields are validated - <case>
    Given I am on the login page
    When I try to sign in with e-mail "<email>" and password "<password>"
    Then the login field "<field>" should show the message "<message>"

    Examples:
      | case           | email          | password     | field    | message                    |
      | empty e-mail   |                | Password123! | email    | Email is required          |
      | invalid e-mail | qa-without-at  | Password123! | email    | Email format is invalid    |
      | empty password | qa@example.com |              | password | Password is required       |
      | short password | qa@example.com | ab           | password | Password length is invalid |

  @smoke
  Scenario: Sign out
    Given there is a registered customer
    And I am signed in
    When I sign out
    Then I should see the sign in option in the menu

  Scenario: Customer area requires login
    When I open My account without being signed in
    Then I should be taken to the login page
