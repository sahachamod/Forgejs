import { FastifyRequest, FastifyReply } from "fastify";
import bcrypt from "bcrypt";

export class AuthController {
  async register(
    req: FastifyRequest<{ Body: { name: string; email: string; password: string } }>,
    reply: FastifyReply
  ) {
    const { name, email, password } = req.body;
    const hashed = await bcrypt.hash(password, 12);

    // Replace with your actual User model insert
    const user = { id: 1, name, email, password: hashed, role: "user" };

    const token = req.server.jwt.sign({ id: user.id, role: user.role });
    return reply.status(201).send({
      data: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    });
  }

  async login(
    req: FastifyRequest<{ Body: { email: string; password: string } }>,
    reply: FastifyReply
  ) {
    const { email, password } = req.body;

    // Replace with your actual User model lookup
    const user = null as { id: number; name: string; email: string; password: string; role: string } | null;
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return reply.status(401).send({ error: "Invalid credentials" });
    }

    const token = req.server.jwt.sign({ id: user.id, role: user.role });
    return reply.send({
      data: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    });
  }

  async logout(_req: FastifyRequest, reply: FastifyReply) {
    // For JWT: client discards the token.
    // For sessions: destroy the session here.
    return reply.status(204).send();
  }

  async me(req: FastifyRequest, reply: FastifyReply) {
    // req.user is set by the AuthMiddleware after verifying the token
    const user = (req as any).user;
    if (!user) return reply.status(401).send({ error: "Unauthenticated" });
    return reply.send({ data: user });
  }
}
