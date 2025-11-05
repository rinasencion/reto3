Feature: SauceDemo E2E Tests
  As a user of SauceDemo
  I want to be able to browse and purchase products
  So that I can complete my shopping experience

  Scenario: Realizar una compra completa en SauceDemo
    Given I am on the login page
    When I login with valid credentials
    And I add a product to the cart
    And I proceed to checkout
    And I fill in the shipping information
    And I complete the purchase
    Then I should see the order confirmation

  Scenario: Validar mensaje de error en login fallido
    Given I am on the login page
    When I try to login with invalid credentials
    Then I should see an error message

  Scenario: Validar la navegación a la página de detalle de un producto
    Given I am logged in to the application
    When I click on a product name
    Then I should see the product details page