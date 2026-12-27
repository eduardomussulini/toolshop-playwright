@regression @registration
Feature: Customer registration

  @smoke
  Scenario: Register a new customer successfully
    Given I am on the registration page
    When I fill in the registration with valid data
    And I submit the registration
    Then I should be taken to the login page
    And I should be able to sign in with the new account

  Scenario: Address is completed from the postcode
    Given I am on the registration page
    When I fill in the registration with valid data
    Then street, city and state should be filled in automatically

  Scenario: Reject an e-mail that is already registered
    Given there is a registered customer
    And I am on the registration page
    When I fill in the registration with that customer's e-mail
    And I submit the registration
    Then I should see the registration error "A customer with this email address already exists."

  Scenario: Reject customers under 18
    Given I am on the registration page
    When I fill in the registration with an age of 17
    And I submit the registration
    Then I should see the registration error "Customer must be 18 years old."

  Scenario: Required registration fields
    Given I am on the registration page
    When I submit the registration
    Then I should see the required field messages:
      | field        | message                   |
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
