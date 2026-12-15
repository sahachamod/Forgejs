import type { FastifyError, FastifyInstance } from "fastify";
import { Sentry } from "../observability/sentry.js";

/**
 * Keeps every error response in the same { message } shape, including
 * Fastify's own schema-validation failures, and never leaks a 500's
 * internals to the client.
 */
export async function registerErrorHandler(fastify: FastifyInstance) {
  fastify.setErrorHandler((error: FastifyError, _request, reply) => {
    if (error.validation) {
      return reply.code(400).send({ message: error.message });
    }

    const statusCode = error.statusCode ?? 500;
    if (statusCode >= 500) {
      fastify.log.error(error);
      Sentry.captureException(error);
      return reply.code(500).send({ message: "Internal server error" });
    }

    return reply.code(statusCode).send({ message: error.message });
  });

  // Fastify's default 404 echoes back the exact route pattern - keep the
  // response generic instead.
  fastify.setNotFoundHandler((_request, reply) => {
    return reply.code(404).send({ message: "Not found" });
  });
}
