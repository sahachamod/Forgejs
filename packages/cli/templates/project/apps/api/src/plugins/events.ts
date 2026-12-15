import { EventEmitter } from "node:events";
import type { FastifyInstance } from "fastify";
import type { AppEvent } from "../app/Events/Event.js";

/** Synchronous in-process pub/sub - handlers run on emit(), errors are logged, not thrown back at the caller. */
class EventBus {
  private emitter = new EventEmitter();

  constructor(private onError: (error: unknown) => void) {
    this.emitter.setMaxListeners(50);
  }

  on<T extends AppEvent>(eventName: string, handler: (event: T) => void | Promise<void>): void {
    this.emitter.on(eventName, (event: T) => {
      void Promise.resolve(handler(event)).catch((error) => this.onError(error));
    });
  }

  emit(event: AppEvent): void {
    this.emitter.emit(event.name, event);
  }
}

declare module "fastify" {
  interface FastifyInstance {
    events: EventBus;
  }
}

export async function registerEvents(fastify: FastifyInstance) {
  fastify.decorate("events", new EventBus((error) => fastify.log.error(error)));
}
