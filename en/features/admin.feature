@regression @admin
Feature: Admin area

  @smoke
  Scenario: Administrator opens the dashboard
    Given I am on the login page
    When I sign in as an administrator
    Then I should see the admin dashboard

  Scenario: Administrator finds a product
    Given I am on the login page
    When I sign in as an administrator
    And I search the admin area for a catalog product
    Then I should see that product in the admin list

  Scenario: Regular customer cannot open the admin area
    Given there is a registered customer
    And I am signed in
    When I try to open the admin dashboard
    Then I should be taken to the login page
