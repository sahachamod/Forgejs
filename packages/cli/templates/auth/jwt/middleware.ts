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
  // Without this check, the refresh token (which validates against the same secret)
  // would work as a bearer token too, since both are signed by the same key - this is
  // what keeps the two token types from being interchangeable.
  if ((request.user as { type?: string }).type !== "access") {
    return reply.code(401).send({ message: "Unauthorized" });
  }
}
