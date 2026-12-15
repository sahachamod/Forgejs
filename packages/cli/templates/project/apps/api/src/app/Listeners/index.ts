import type { FastifyInstance } from "fastify";
import { UserRegistered } from "../Events/UserRegistered.js";
import { LogUserRegistration } from "./LogUserRegistration.js";
// forgejs:listener-imports

/**
 * Wires every listener to its event name. `forgejs make:listener <Name> --on <Event>`
 * adds an entry here automatically.
 */
export function registerListeners(fastify: FastifyInstance) {
  fastify.events.on(UserRegistered.eventName, (event: UserRegistered) => new LogUserRegistration().handle(event));
  // forgejs:listener-registry
}
