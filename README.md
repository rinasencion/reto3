# SauceDemo E2E and API Testing Project

This project implements automated tests for SauceDemo using Playwright with Screenplay pattern for E2E tests and Karate for API testing.

## Project Structure

```
├── src/
│   └── screenplay/
│       ├── core/
│       │   └── Actor.ts
│       ├── tasks/
│       │   └── Shopping.ts
│       └── questions/
│           └── Assertions.ts
├── features/
│   ├── saucedemo.feature
│   └── step_definitions/
│       └── saucedemo.steps.ts
├── karate/
│   └── api/
│       └── SauceDemoApi.feature
├── .env
├── cucumber.json
├── package.json
└── tsconfig.json
```

## Setup

1. Install dependencies:
   ```powershell
   npm install
   ```

2. Install Playwright browsers (required for Playwright to run):
   ```powershell
   npx playwright install
   ```

3. Configure environment variables:
   Create a `.env` file with (note: we use APP_USERNAME / APP_PASSWORD to avoid colliding with OS vars like `USERNAME` on Windows):
   ```ini
   BASE_URL=https://www.saucedemo.com
   API_BASE_URL=https://api.saucedemo.com
   APP_USERNAME=standard_user
   APP_PASSWORD=secret_sauce
   ```

## Running Tests

### E2E Tests
```bash
npm run test:e2e
```

### API Tests
```bash
npm run test:api
```

### Run All Tests
```bash
npm test
```

## Test Scenarios

### E2E Tests
1. Complete Purchase Flow
2. Login Error Validation
3. Product Details Navigation

### API Tests
1. Login API Contract Test
2. Products API Contract Test
3. Login and Get Products Flow Test

## Continuous Integration (CI)

This project expects the following environment variables to be set in your CI environment (store them as secrets):

- APP_USERNAME — username for the E2E tests (e.g. `standard_user`)
- APP_PASSWORD — password for the E2E tests (e.g. `secret_sauce`)
- BASE_URL — (optional) base URL for the web app (defaults to https://www.saucedemo.com)

Example GitHub Actions workflow (minimal) to run E2E tests:

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
   e2e:
      runs-on: ubuntu-latest
      steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
            with:
               node-version: '18'
         - name: Install dependencies
            run: npm ci
         - name: Install Playwright browsers
            run: npx playwright install --with-deps
         - name: Run E2E tests
            env:
               APP_USERNAME: ${{ secrets.APP_USERNAME }}
               APP_PASSWORD: ${{ secrets.APP_PASSWORD }}
               BASE_URL: ${{ secrets.BASE_URL }}
            run: npm run test:e2e
```

Notes for CI environments
- Ensure the runner has Node.js installed (the workflow above sets it).
- If you run the Karate API tests, make sure Java (11+) is available and invoke Karate via the appropriate Maven/Gradle command or Karate CLI. Example (if you use Maven):

```bash
# from a Java/Karate-enabled project
mvn -DskipTests=false test
```

- If you need headful browser debugging in CI, remove headless flags or set Playwright to run non-headless (not typical for CI).

Cleaning debug logs
- Before pushing to main, remove or reduce the `console.log` debug statements introduced during troubleshooting, or replace them with a logger behind a debug flag.