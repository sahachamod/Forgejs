import type { FastifyRequest, FastifyReply } from "fastify";

/**
 * Register as a route's `onRequest`/`preHandler` to require a logged-in
 * session: `fastify.get("/me", { onRequest: authMiddleware }, handler)`.
 */
export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  if (!request.session.get("userId")) {
    return reply.code(401).send({ message: "Unauthorized" });
  }
}
