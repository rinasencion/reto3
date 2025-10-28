export interface Actor {
    attemptsTo(task: Task): Promise<void>;
    asks(question: Question<any>): Promise<any>;
}

export interface Task {
    perform(actor: Actor): Promise<void>;
}

export interface Question<T> {
    answeredBy(actor: Actor): Promise<T>;
}

export interface Interaction {
    execute(): Promise<void>;
}

// Después (versión corregida y compatible):
export class BaseActor implements Actor {
    // 1. Declara la propiedad explícitamente fuera del constructor
    private name: string; 

    // 2. Asigna el valor dentro del constructor
    constructor(name: string) {
        this.name = name;
    }
    // ...

    async attemptsTo(task: Task): Promise<void> {
        await task.perform(this);
    }

    async asks(question: Question<any>): Promise<any> {
        return await question.answeredBy(this);
    }
}