import { Question, Actor } from '../core/Actor.js';
import { Page } from '@playwright/test';

// Las clases ErrorMessage y OrderConfirmation ya están correctas.

// 🛠️ CORRECCIÓN DE ProductDetails
export class ProductDetails implements Question<string> {
    // 1. Declarar la propiedad explícitamente
    private page: Page;

    // 2. Usar un constructor estándar para asignar el valor
    constructor(page: Page) {
        this.page = page; // Asignación de la propiedad
    }

    static title(page: Page): ProductDetails {
        return new ProductDetails(page);
    }

    async answeredBy(actor: Actor): Promise<string> {
        const title = await this.page.$('.inventory_details_name');
        return title ? await title.textContent() || '' : '';
    }
}

// ✅ CLASE 1: ErrorMessage (Corregida)
export class ErrorMessage implements Question<string> {
    private page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    static displayed(page: Page): ErrorMessage {
        return new ErrorMessage(page);
    }

    async answeredBy(actor: Actor): Promise<string> {
        // Selector común para el mensaje de error de SauceDemo
        const error = await this.page.$('[data-test="error"]'); 
        return error ? await error.textContent() || '' : '';
    }
}

// ✅ CLASE 2: OrderConfirmation (Corregida)
export class OrderConfirmation implements Question<boolean> {
    private page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    static isDisplayed(page: Page): OrderConfirmation {
        return new OrderConfirmation(page);
    }

    async answeredBy(actor: Actor): Promise<boolean> {
        // Selector común para la confirmación de orden de SauceDemo
        const confirmation = await this.page.$('.complete-header'); 
        return !!confirmation;
    }
}

