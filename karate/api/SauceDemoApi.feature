Feature: SauceDemo API Tests

  Background:
    * url baseUrl
    * header Accept = 'application/json'
    * header Content-Type = 'application/json'

  Scenario: Login API Contract Test
    Given path '/login'
    And request { username: '#(username)', password: '#(password)' }
    When method POST
    Then status 200
    And match response contains { authToken: '#string' }

  Scenario: Get Products API Contract Test
    Given path '/products'
    When method GET
    Then status 200
    And match response == '#[_>0]'
    And match each response contains { id: '#number', name: '#string', price: '#number' }

  Scenario: Login and Get Products Flow Test
    Given path '/login'
    And request { username: '#(username)', password: '#(password)' }
    When method POST
    Then status 200
    * def authToken = response.authToken

    Given path '/products'
    And header Authorization = 'Bearer ' + authToken
    When method GET
    Then status 200
    And match response == '#[_>0]'

  Scenario: Login and Get Products Flow Test (full URL)
    Given url baseUrl + '/login'
    And request { username: '#(username)', password: '#(password)' }
    When method POST
    Then status 200
    * def authToken = response.authToken

    Given url baseUrl + '/products'
    And header Authorization = 'Bearer ' + authToken
    When method GET
    Then status 200
    And match response == '#[_>0]'