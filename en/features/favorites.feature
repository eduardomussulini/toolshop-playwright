@regression @favorites
Feature: Favorite products

  Scenario: Add and remove a favorite
    Given there is a registered customer
    And I am signed in
    And I am on the page of an available product
    When I add the product to my favorites
    Then I should see the notice "Product added to your favorites list."
    And the product should be listed in my favorites
    When I remove the product from my favorites
    Then the product should not be listed in my favorites

  Scenario: Reject a duplicate favorite
    Given there is a registered customer
    And I am signed in
    And the product is already in my favorites
    When I add the product to my favorites
    Then I should see the notice "Product already in your favorites list."

  Scenario: Guests cannot add favorites
    Given I am on the page of an available product
    When I add the product to my favorites
    Then I should see the notice "Unauthorized, can not add product to your favorite list."
