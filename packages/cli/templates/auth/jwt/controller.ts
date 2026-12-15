import type { FastifyRequest, FastifyReply } from "fastify";
import { hashPassword, verifyPassword } from "../../../Services/PasswordHasher.js";
import { createUser, findUserByEmail, findUserById } from "../../../Models/User.js";
import { authConfig } from "../../../../config/auth.js";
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
  /** GET /api/auth/csrf - call this first; send the token back as x-csrf-token on /refresh and /logout. */
  async csrfToken(_request: FastifyRequest, reply: FastifyReply) {
    return reply.send({ csrfToken: reply.generateCsrf() });
  }

  private async issueTokens(
    user: { id: string; email: string; name?: string; role: string },
    reply: FastifyReply,
    statusCode = 200
  ) {
    const payload = { sub: user.id, email: user.email };
    const accessToken = await reply.jwtSign(payload, { expiresIn: authConfig.accessTokenTtl });
    const refreshToken = await reply.jwtSign(payload, { expiresIn: authConfig.refreshTokenTtl });

    reply.setCookie(authConfig.refreshCookieName, refreshToken, {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: "lax",
      path: "/api/auth/refresh",
      maxAge: authConfig.refreshCookieMaxAgeSec,
    });

    return reply.code(statusCode).send({ data: { user: publicUser(user), accessToken } });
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

    return this.issueTokens(user, reply, 201);
  }

  async login(request: FastifyRequest, reply: FastifyReply) {
    const { email, password } = request.body as Credentials;
    const user = await findUserByEmail(email);

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      AuditLogger.record({ actorEmail: email, action: "user.login_failed", ip: request.ip });
      return reply.code(401).send({ message: "Invalid email or password" });
    }

    AuditLogger.record({ actorId: user.id, actorEmail: user.email, action: "user.login", ip: request.ip });
    return this.issueTokens(user, reply);
  }

  /** POST /api/auth/refresh - cookie-authenticated, so it's behind CSRF protection. */
  async refresh(request: FastifyRequest, reply: FastifyReply) {
    const token = request.cookies[authConfig.refreshCookieName];
    if (!token) {
      return reply.code(401).send({ message: "Missing refresh token" });
    }

    let payload: { sub: string; email: string };
    try {
      payload = request.server.jwt.verify(token);
    } catch {
      return reply.code(401).send({ message: "Invalid or expired refresh token" });
    }

    const user = await findUserById(payload.sub);
    if (!user) {
      return reply.code(401).send({ message: "Unauthorized" });
    }

    return this.issueTokens(user, reply);
  }

  async logout(_request: FastifyRequest, reply: FastifyReply) {
    reply.clearCookie(authConfig.refreshCookieName, { path: "/api/auth/refresh" });
    return reply.code(204).send();
  }

  async me(request: FastifyRequest, reply: FastifyReply) {
    const payload = request.user as { sub: string; email: string };
    const user = await findUserById(payload.sub);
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
}

export default new AuthController();
