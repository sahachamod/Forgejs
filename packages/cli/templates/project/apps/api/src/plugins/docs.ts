import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import type { FastifyInstance } from "fastify";
import { appConfig } from "../config/app.js";

/**
 * Auto-generated from route `schema` options. Served at /docs.
 *
 * The browsable UI is skipped in production by default - it hands anyone who finds it a
 * full map of every route, parameter, and schema. Set API_DOCS_ENABLED=true to opt back
 * in (e.g. behind your own reverse-proxy auth).
 */
export async function registerDocs(fastify: FastifyInstance) {
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: `${appConfig.name} API`,
        version: "0.1.0",
      },
    },
  });

  const docsEnabled = appConfig.env !== "production" || process.env.API_DOCS_ENABLED === "true";
  if (docsEnabled) {
    await fastify.register(swaggerUi, {
      routePrefix: "/docs",
    });
  }
}
