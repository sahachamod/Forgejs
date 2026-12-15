import type { FastifyInstance } from "fastify";
import healthRoutes from "./health.js";
// forgejs:imports

/**
 * Central route registrar. `forgejs make:route <name>` generates a new
 * resource route file and wires it in here automatically, between the
 * forgejs:imports / forgejs:register markers below.
 */
export async function registerRoutes(fastify: FastifyInstance) {
  await fastify.register(healthRoutes, { prefix: "/api" });
  // forgejs:register
}
