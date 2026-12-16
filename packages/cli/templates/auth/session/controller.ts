import type { FastifyRequest, FastifyReply } from "fastify";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from "../../../Services/PasswordHasher.js";
import { createUser, findUserByEmail, findUserById } from "../../../Models/User.js";
import { UserRegistered } from "../../../Events/UserRegistered.js";
import { UserPolicy } from "../../../Policies/UserPolicy.js";
import { authorize } from "../../../Services/Gate.js";
import { AuditLogger } from "../../../Services/AuditLogger.js";

interface Credentials {
  email: string;
  password: string;
  name?: string;
}

function publicUser(user: { id: string; email: string; name?: string; role: string }) {
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export class AuthController {
  /** GET /api/auth/csrf - call this first; send the token back as the x-csrf-token header on register/login/logout. */
  async csrfToken(_request: FastifyRequest, reply: FastifyReply) {
    return reply.send({ csrfToken: reply.generateCsrf() });
  }

  async register(request: FastifyRequest, reply: FastifyReply) {
    // email/password presence and shape are enforced by RegisterRequest's route schema.
    const { email, password, name } = request.body as Credentials;

    const existing = await findUserByEmail(email);
    if (existing) {
      return reply.code(409).send({ message: "Email is already in use" });
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser({ email, name, passwordHash });
    request.server.events.emit(new UserRegistered(publicUser(user)));
    AuditLogger.record({ actorId: user.id, actorEmail: user.email, action: "user.registered", ip: request.ip });

    request.session.set("userId", user.id);
    await request.session.save();

    return reply.code(201).send({ data: publicUser(user) });
  }

  async login(request: FastifyRequest, reply: FastifyReply) {
    const { email, password } = request.body as Credentials;
    const user = await findUserByEmail(email);

    const passwordValid = await verifyPassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
    if (!user || !passwordValid) {
      AuditLogger.record({ actorEmail: email, action: "user.login_failed", ip: request.ip });
      return reply.code(401).send({ message: "Invalid email or password" });
    }

    AuditLogger.record({ actorId: user.id, actorEmail: user.email, action: "user.login", ip: request.ip });
    request.session.set("userId", user.id);
    await request.session.save();

    return reply.send({ data: publicUser(user) });
  }

  async logout(request: FastifyRequest, reply: FastifyReply) {
    const userId = request.session.get("userId");
    await request.session.destroy();
    if (userId) {
      AuditLogger.record({ actorId: userId, action: "user.logout", ip: request.ip });
    }
    return reply.code(204).send();
  }

  async me(request: FastifyRequest, reply: FastifyReply) {
    const userId = request.session.get("userId");
    const user = userId ? await findUserById(userId) : undefined;
    if (!user) {
      return reply.code(401).send({ message: "Unauthorized" });
    }
    // Always true here (you can only ever fetch your own /me) - it's the wiring
    // that matters: a route over someone else's resource would call this same
    // way and actually get refused when actor.id !== target.id.
    authorize(UserPolicy.view(publicUser(user), publicUser(user)));
    return reply.send({ data: publicUser(user) });
  }

  /** GET /api/auth/admin/ping - demonstrates requireRole("admin"); see routes.ts. */
  async adminPing(_request: FastifyRequest, reply: FastifyReply) {
    return reply.send({ data: "pong (admin-only)" });
  }

  /**
   * Used by the OIDC callback instead of login/register: the session cookie is already
   * enough to authenticate the browser's next request, so there's nothing to hand back
   * except a redirect to the SPA.
   */
  async completeOidcLogin(user: { id: string }, request: FastifyRequest, reply: FastifyReply, redirectTo: string) {
    const target = new URL(redirectTo);
    const allowed = new Set((process.env.CORS_ORIGIN ?? "http://localhost:5173").split(",").map(o => new URL(o.trim()).origin));
    if (!allowed.has(target.origin)) {
      return reply.code(400).send({ message: "Redirect origin not in CORS_ORIGIN allowlist." });
    }
    request.session.set("userId", user.id);
    await request.session.save();
    return reply.redirect(redirectTo);
  }
}

export default new AuthController();
