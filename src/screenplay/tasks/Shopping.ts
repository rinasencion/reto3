import { Task, Actor } from '../core/Actor.js';
import { Page } from '@playwright/test';


/**
 * Tarea para realizar el proceso de inicio de sesión.
 */
export class Login implements Task {
    private page: Page;
    private username: string;
    private password: string;

    constructor(page: Page, username: string, password: string) {
        this.page = page;
        this.username = username;
        this.password = password;
    }

    /**      * Factory method para crear la tarea Login.
     */
    static with(page: Page, username: string, password: string): Login {
        return new Login(page, username, password);
    }

    async perform(actor: Actor): Promise<void> {
        await this.page.fill('#user-name', this.username);
        await this.page.fill('#password', this.password);
        await this.page.click('#login-button');
		// Esperar por resultado: o bien la lista de productos (login exitoso)
		// o bien el contenedor de error (login fallido). Esto evita timeouts
		// cuando se usan credenciales inválidas en escenarios negativos.
		const inventoryPromise = this.page.waitForSelector('.inventory_list', { timeout: 5000 }).then(() => 'inventory').catch(() => null);
		const errorPromise = this.page.waitForSelector('[data-test="error"]', { timeout: 5000 }).then(() => 'error').catch(() => null);
		const result = await Promise.race([inventoryPromise, errorPromise]);
		// result será 'inventory' si se navegó correctamente o 'error' si hubo fallo
		console.log('DEBUG: Login result ->', result, ' current URL ->', await this.page.url());
		if (result === 'error') {
			const text = await this.page.textContent('[data-test="error"]');
			console.log('DEBUG: Login error text ->', text);
		}
    }
}

// ---

/**
 * Tarea para añadir un producto específico al carrito.
 */
export class AddToCart implements Task {
    private page: Page;
    private productId: string;

    constructor(page: Page, productId: string) {
        this.page = page;
        this.productId = productId;
    }

    /**      * Factory method para crear la tarea AddToCart.
     * Se ha renombrado de 'product' a 'itemWithId' para mayor claridad del patrón Screenplay.
     */
    static itemWithId(page: Page, productId: string): AddToCart {
        return new AddToCart(page, productId);
    }

    async perform(actor: Actor): Promise<void> {
        // Usa el ID para encontrar el botón de "Add to Cart" correspondiente
        await this.page.click(`[data-test="add-to-cart-${this.productId}"]`);
    }
}

// ---

/**
 * Tarea para iniciar y completar el proceso de pago.
 */
export class Checkout implements Task {
    private page: Page; 
    private firstName: string; 
    private lastName: string; 
    private postalCode: string;

    constructor(page: Page, firstName: string, lastName: string, postalCode: string) {
        this.page = page;
        this.firstName = firstName;
        this.lastName = lastName;
        this.postalCode = postalCode;
    }

    /**      * Factory method para crear la tarea Checkout.
     */
    static withInformation(
        page: Page, 
        firstName: string, 
        lastName: string, 
        postalCode: string
    ): Checkout {
        return new Checkout(page, firstName, lastName, postalCode);
    }

    async perform(actor: Actor): Promise<void> {
        // 1. Ir a la página del carrito (asumiendo que ya hay productos y estamos en la vista de productos)
        await this.page.click('[data-test="shopping-cart-link"]'); // Paso sugerido: ir al carrito primero

        // 2. Iniciar el checkout
        await this.page.click('[data-test="checkout"]');
        
        // 3. Rellenar información
        await this.page.fill('[data-test="firstName"]', this.firstName);
        await this.page.fill('[data-test="lastName"]', this.lastName);
        await this.page.fill('[data-test="postalCode"]', this.postalCode);
        await this.page.click('[data-test="continue"]');
        
        // 4. Finalizar la compra
        await this.page.click('[data-test="finish"]');
    }
}