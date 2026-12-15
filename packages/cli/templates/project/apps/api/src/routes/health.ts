import type { FastifyInstance } from "fastify";
import healthController from "../app/Http/Controllers/Api/V1/HealthController.js";

export default async function healthRoutes(fastify: FastifyInstance) {
  fastify.get("/health", healthController.index.bind(healthController));
}
