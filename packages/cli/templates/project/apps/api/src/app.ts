import Fastify from "fastify";
import { registerCors } from "./plugins/cors.js";
import { registerRoutes } from "./routes/index.js";

export async function buildApp() {
  const fastify = Fastify({ logger: true });

  await registerCors(fastify);
  await registerRoutes(fastify);

  return fastify;
}
