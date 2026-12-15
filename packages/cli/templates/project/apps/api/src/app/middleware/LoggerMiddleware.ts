import type { FastifyRequest, FastifyReply } from "fastify";

export async function loggerMiddleware(request: FastifyRequest, reply: FastifyReply) {
  request.log.info({ method: request.method, url: request.url }, "incoming request");
}
