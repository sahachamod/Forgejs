import type { FastifyInstance } from "fastify";
import healthController from "../app/controllers/HealthController.js";

export default async function healthRoutes(fastify: FastifyInstance) {
  fastify.get("/health", healthController.index.bind(healthController));
}
