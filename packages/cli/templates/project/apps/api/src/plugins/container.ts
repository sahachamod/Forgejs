import type { FastifyInstance } from "fastify";

type Factory<T> = () => T;

/**
 * A small service container - not a full IoC framework. Register a binding
 * once, resolve it anywhere via fastify.container.resolve("key").
 */
export class Container {
  private factories = new Map<string, Factory<unknown>>();
  private singletons = new Map<string, unknown>();

  bind<T>(key: string, factory: Factory<T>): void {
    this.factories.set(key, factory);
  }

  singleton<T>(key: string, factory: Factory<T>): void {
    this.bind(key, () => {
      if (!this.singletons.has(key)) {
        this.singletons.set(key, factory());
      }
      return this.singletons.get(key) as T;
    });
  }

  resolve<T>(key: string): T {
    const factory = this.factories.get(key);
    if (!factory) {
      throw new Error(`No binding registered for "${key}"`);
    }
    return factory() as T;
  }
}

declare module "fastify" {
  interface FastifyInstance {
    container: Container;
  }
}

export async function registerContainer(fastify: FastifyInstance) {
  const container = new Container();

  // Example binding - resolve it with: fastify.container.resolve("clock")
  container.singleton("clock", () => ({ now: () => new Date().toISOString() }));

  fastify.decorate("container", container);
}
