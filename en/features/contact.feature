@regression @contact
Feature: Contact form

  Background:
    Given I am on the contact page

  @smoke
  Scenario: Send a message successfully
    When I fill in the contact form with valid data
    And I submit the message
    Then I should see the confirmation message

  Scenario: Send a message with an empty text attachment
    When I fill in the contact form with valid data
    And I attach the file "attachment.txt" of type "text/plain"
    And I submit the message
    Then I should see the confirmation message

  Scenario: Reject an attachment that is not a text file
    When I fill in the contact form with valid data
    And I attach the file "photo.png" of type "image/png"
    And I submit the message
    Then the contact field "attachment" should show the message "File should have a txt extension."

  Scenario Outline: Minimum message length - <length> characters
    When I fill in the contact form with a message of <length> characters
    And I submit the message
    Then the contact field "message" should show the message "<message>"

    Examples:
      | length | message                               |
      | 0      | Message is required                   |
      | 49     | Message must be minimal 50 characters |

  Scenario: Message with exactly 50 characters is accepted
    When I fill in the contact form with a message of 50 characters
    And I submit the message
    Then I should see the confirmation message
