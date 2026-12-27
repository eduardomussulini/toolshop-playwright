@regression @navigation
Feature: Top menu navigation

  Background:
    Given I am on the home page

  Scenario Outline: Open the <category> category from the menu
    When I open the category "<category>" from the menu
    Then I should see the page title "<title>"

    Examples:
      | category    | title                 |
      | Hand Tools  | Category: Hand Tools  |
      | Power Tools | Category: Power Tools |
      | Other       | Category: Other       |
      | Rentals     | Rentals               |

  Scenario Outline: Change the site language to <language>
    When I change the language to "<language>"
    Then the sign in option should read "<text>"

    Examples:
      | language | text           |
      | ES       | Iniciar sesión |
      | FR       | Se connecter   |
      | DE       | Einloggen      |
