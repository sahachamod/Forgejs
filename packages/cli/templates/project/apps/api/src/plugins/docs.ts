import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import type { FastifyInstance } from "fastify";
import { appConfig } from "../config/app.js";

/** Auto-generated from route `schema` options. Served at /docs. */
export async function registerDocs(fastify: FastifyInstance) {
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: `${appConfig.name} API`,
        version: "0.1.0",
      },
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: "/docs",
  });
}
