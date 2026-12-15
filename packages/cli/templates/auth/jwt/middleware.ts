import type { FastifyRequest, FastifyReply } from "fastify";

/**
 * Register as a route's `onRequest` to require a valid `Authorization:
 * Bearer <accessToken>` header: `fastify.get("/me", { onRequest: authMiddleware }, handler)`.
 */
export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
  } catch {
    return reply.code(401).send({ message: "Unauthorized" });
  }
}
