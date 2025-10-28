const express = require('express');
const bodyParser = require('body-parser');

const port = process.env.MOCK_PORT || 8080;
const app = express();
app.use(bodyParser.json());

app.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username === (process.env.APP_USERNAME || 'standard_user') && password === (process.env.APP_PASSWORD || 'secret_sauce')) {
    return res.json({ authToken: 'mock-token-123' });
  }
  return res.status(401).json({ message: 'Invalid credentials' });
});

app.get('/products', (req, res) => {
  const products = [
    { id: 1, name: 'Sauce Labs Backpack', price: 29.99 },
    { id: 2, name: 'Sauce Labs Bike Light', price: 9.99 }
  ];
  return res.json(products);
});

const server = app.listen(port, () => {
  console.log('Mock API listening on port', port);
});

process.on('SIGINT', () => server.close(() => process.exit(0)));
process.on('SIGTERM', () => server.close(() => process.exit(0)));
