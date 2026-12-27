@regression @catalog
Feature: Product catalog

  Background:
    Given I am on the home page

  @smoke
  Scenario: Search for a product by name
    When I search for "Hammer"
    Then every product displayed should have "Hammer" in its name

  Scenario: Search with no results
    When I search for "unknownproduct"
    Then I should see the notice that no products were found

  Scenario: Clearing the search brings the listing back
    When I search for "Hammer"
    And I clear the search
    Then I should see the product listing

  Scenario Outline: Sort products by price - <option>
    When I sort the products by "<option>"
    Then the prices should be in "<order>" order

    Examples:
      | option             | order      |
      | Price (Low - High) | ascending  |
      | Price (High - Low) | descending |

  Scenario: Filter products by brand
    When I filter the products by "MightyCraft Hardware"
    And I open the first product
    Then the product brand should be "MightyCraft Hardware"

  Scenario: Filter products by category
    When I filter the products by "Pliers"
    And I open the first product
    Then the product category should be "Pliers"

  Scenario: Filter eco-friendly products only
    When I filter eco-friendly products only
    Then every product displayed should have the eco-friendly badge

  Scenario: Browse the catalog pages
    When I go to page 2 of the catalog
    Then I should see products different from those on the first page
