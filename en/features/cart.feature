@regression @cart
Feature: Shopping cart

  @smoke
  Scenario: Add a product to the cart
    Given I am on the page of an available product
    When I add 2 units to the cart
    Then I should see the notice "Product added to shopping cart."
    And the menu should show 2 items in the cart
    And the cart should show the product with 2 units

  Scenario: Changing the quantity recalculates the total
    Given I have 1 eco-friendly and 0 regular units in the cart
    When I change the eco-friendly product quantity to 3
    Then the cart total should match 3 eco-friendly and 0 regular units

  Scenario: Removing the only product empties the cart
    Given I have 1 eco-friendly and 0 regular units in the cart
    When I remove the eco-friendly product from the cart
    Then I should see the notice "Product deleted."
    And the cart should be empty

  # Boundary value analysis: the rule requires MORE than half of the units to be eco-friendly.
  Scenario Outline: 5% eco-friendly discount - <case>
    Given I have <eco> eco-friendly and <regular> regular units in the cart
    Then the eco-friendly discount <result> be displayed
    And the cart total should match <eco> eco-friendly and <regular> regular units

    Examples:
      | case              | eco | regular | result     |
      | eco-friendly only | 1   | 0       | should     |
      | above half        | 2   | 1       | should     |
      | exactly half      | 1   | 1       | should not |
      | below half        | 1   | 2       | should not |

  Scenario Outline: Quantity limits on the product page - <case>
    Given I am on the page of an available product
    When I enter the quantity <entered>
    Then the quantity should be <expected>

    Examples:
      | case          | entered | expected |
      | below minimum | 0       | 1        |
      | minimum       | 1       | 1        |
      | maximum       | 99      | 99       |
      | above maximum | 100     | 99       |
