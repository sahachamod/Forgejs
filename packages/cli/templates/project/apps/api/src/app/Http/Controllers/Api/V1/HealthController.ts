import type { FastifyRequest, FastifyReply } from "fastify";

export class HealthController {
  async index(request: FastifyRequest, reply: FastifyReply) {
    const clock = request.server.container.resolve<{ now: () => string }>("clock");
    request.server.queue.dispatch("LogActivityJob", { message: "health check hit" });

    return reply.send({ status: "ok", app: "__APP_NAME__", time: clock.now() });
  }
}

export default new HealthController();
