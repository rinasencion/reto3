// features/step_definitions/saucedemo.steps.ts

import { expect } from '@playwright/test';
import { Given, When, Then, After, setDefaultTimeout } from '@cucumber/cucumber';

import { chromium, Page, Browser } from '@playwright/test';
// @/ apunta a src/
import { BaseActor } from '@/screenplay/core/Actor'; 
import { Login, AddToCart, Checkout } from '@/screenplay/tasks/Shopping';
import { ErrorMessage, OrderConfirmation, ProductDetails } from '@/screenplay/questions/Assertions';
// ...
import * as dotenv from 'dotenv';

dotenv.config();

// Aumentar timeout por defecto de Playwright/Cucumber para pasos que interactúan con Playwright
// NOTA: Se ha aumentado a 60s, pero Playwright tiene su propio timeout por defecto de 30s.
setDefaultTimeout(60 * 1000); 

let browser: Browser;
let page: Page;
let actor: BaseActor;

// --- GIVEN ---

Given('I am on the login page', async () => {
    // Inicializar browser, página y actor
    browser = await chromium.launch();
    page = await browser.newPage();
    actor = new BaseActor('Customer');
    await page.goto(process.env.BASE_URL || 'https://www.saucedemo.com');
});

Given('I am logged in to the application', async () => {
    // Este step debe manejar la navegación completa y el login, reutilizando la lógica.
    if (!browser) {
        browser = await chromium.launch();
    }
    if (!page) {
        page = await browser.newPage();
    }
    actor = new BaseActor('Customer');
    await page.goto(process.env.BASE_URL || 'https://www.saucedemo.com');
    
    await actor.attemptsTo(
        Login.with(
            page,
            process.env.APP_USERNAME || 'standard_user',
            process.env.APP_PASSWORD || 'secret_sauce'
        )
    );
    // 🚨 AJUSTE CRÍTICO: Esperar la redirección en este step también
    await page.waitForURL('**/inventory.html'); 
});

// --- WHEN ---

When('I login with valid credentials', async () => {
    await actor.attemptsTo(
        Login.with(
            page,
            process.env.APP_USERNAME || 'standard_user',
            process.env.APP_PASSWORD || 'secret_sauce'
        )
    );
    // 🚨 AJUSTE CRÍTICO: Esperar a que la página de inventario cargue después del login.
    // Esto resuelve los Timeouts en los pasos subsiguientes.
    await page.waitForURL('**/inventory.html'); 
});

When('I try to login with invalid credentials', async () => {
    // 🚨 AJUSTE CRÍTICO: Usar una Task que NO espere la URL de inventario.
    // Ya que la Task Login hace el click y se asume que no hay redirección exitosa.
    await actor.attemptsTo(
        Login.with(page, 'invalid_user', 'invalid_password')
    );
    // Simplemente esperamos que la página deje de hacer algo después del click
    await page.waitForLoadState('domcontentloaded');
});

When('I add a product to the cart', async () => {
    // Para simplificar la depuración de Timeouts, usaremos la interacción directa en el Step:
    // **NOTA:** Aquí debes usar el static method itemWithId si renombraste AddToCart
    await actor.attemptsTo(
        AddToCart.itemWithId(page, 'sauce-labs-backpack')
    );
});

When('I proceed to checkout', async () => {
    // Flujo completo: ir al carrito y luego hacer click en Checkout
    await page.click('[data-test="shopping-cart-link"]');
    // Esperar que la página del carrito cargue
    await page.waitForURL('**/cart.html');
    await page.click('[data-test="checkout"]');
    // Esperar que la página de información de envío cargue
    await page.waitForURL('**/checkout-step-one.html');
});

When('I fill in the shipping information', async () => {
    // Usaremos interacciones directas en el Step para simplificar,
    // asumiendo que el paso anterior nos llevó a esta página.
    await page.fill('[data-test="firstName"]', 'John');
    await page.fill('[data-test="lastName"]', 'Doe');
    await page.fill('[data-test="postalCode"]', '12345');
    await page.click('[data-test="continue"]');
    // Esperar que la página de resumen cargue
    await page.waitForURL('**/checkout-step-two.html');
});

When('I complete the purchase', async () => {
    // Finalizar la compra
    await page.click('[data-test="finish"]');
    // Esperar que la página de confirmación cargue
    await page.waitForURL('**/checkout-complete.html');
});

When('I click on a product name', async () => {
    // Ahora que el login está corregido, el selector debe existir
    // Usamos click() de Playwright que incluye espera implícita.
    await page.click('.inventory_item_name');
});

// --- THEN ---

Then('I should see an error message', async () => {
    const message = await actor.asks(ErrorMessage.displayed(page));
    expect(message).toContain('Epic sadface');
});

Then('I should see the order confirmation', async () => {
    const isConfirmed = await actor.asks(OrderConfirmation.isDisplayed(page));
    expect(isConfirmed).toBe(true);
});

Then('I should see the product details page', async () => {
    const title = await actor.asks(ProductDetails.title(page));
    expect(title).toBeTruthy();
});

// After hook: cerrar page y browser para evitar fugas de recursos entre escenarios
After(async () => {
    try {
        if (page) {
            await page.close();
        }
    } catch (e) {
        // ignore close errors
    }

    try {
        if (browser) {
            await browser.close();
        }
    } catch (e) {
        // ignore close errors
    }
    // Clear references so next scenario recreates browser/page (avoid using closed objects)
    try {
        page = undefined as unknown as Page;
    } catch (e) {}
    try {
        browser = undefined as unknown as Browser;
    } catch (e) {}
    try {
        actor = undefined as unknown as BaseActor;
    } catch (e) {}
});