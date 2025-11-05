Feature: SauceDemo Mock API

  Background:
    # Simula la base de datos de productos y usuarios
    * def products =
    """
    [
      { "id": 1, "name": "Sauce Labs Backpack", "price": 29.99, "desc": "carry your gear" },
      { "id": 2, "name": "Sauce Labs Bike Light", "price": 9.99, "desc": "light up the road" },
      { "id": 3, "name": "Sauce Labs Bolt T-Shirt", "price": 15.99, "desc": "lightning fast" }
    ]
    """

    * def users =
    """
    {
      "standard_user": "secret_sauce",
      "locked_out_user": "secret_sauce"
    }
    """

  # =========================================================================
  # 1. Endpoint de LOGIN (POST /login)
  # =========================================================================
  @mock
  Scenario: methodIsPost
    * method POST
    * path /login

    # Validar que los campos están presentes
    * def username = request.username
    * def password = request.password
    * match username == '#string'
    * match password == '#string'

    # Lógica de Autenticación
    * def expectedPassword = users[username]
    * if (expectedPassword == password)
      * def response = { authToken: 'mocked-token-for-' + username }
      * status 200
    * else if (username == 'locked_out_user')
      * def response = { error: 'User is locked out' }
      * status 403
    * else
      * def response = { error: 'Invalid credentials' }
      * status 401

  # =========================================================================
  # 2. Endpoint de PRODUCTOS (GET /products)
  # =========================================================================
  @mock
  Scenario: methodIsGet
    * method GET
    * path /products

    # Lógica de listado de productos
    * def response = products
    * status 200
