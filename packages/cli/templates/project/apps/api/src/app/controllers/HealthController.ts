import type { FastifyRequest, FastifyReply } from "fastify";

export class HealthController {
  async index(request: FastifyRequest, reply: FastifyReply) {
    return reply.send({ status: "ok", app: "__APP_NAME__" });
  }
}

export default new HealthController();
