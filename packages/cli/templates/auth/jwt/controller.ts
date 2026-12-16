import { randomUUID } from "node:crypto";
import type { FastifyRequest, FastifyReply } from "fastify";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from "../../../Services/PasswordHasher.js";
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

  private async signTokensAndSetRefreshCookie(user: { id: string; email: string; name?: string; role: string }, reply: FastifyReply) {
    // `type` keeps the two tokens from being interchangeable - without it, a leaked
    // access token (short-lived, but handled in more places: logs, browser memory,
    // Authorization headers) could otherwise be replayed straight into /refresh to
    // mint a brand-new 7-day refresh token. `jti` on the refresh token is what logout()
    // revokes - access tokens are too short-lived to need their own revocation list.
    const accessToken = await reply.jwtSign(
      { sub: user.id, email: user.email, type: "access" },
      { expiresIn: authConfig.accessTokenTtl }
    );
    const jti = randomUUID();
    const refreshToken = await reply.jwtSign(
      { sub: user.id, email: user.email, type: "refresh", jti },
      { expiresIn: authConfig.refreshTokenTtl }
    );

    reply.setCookie(authConfig.refreshCookieName, refreshToken, {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: "lax",
      path: "/api/auth",
      maxAge: authConfig.refreshCookieMaxAgeSec,
    });

    return accessToken;
  }

  private async issueTokens(
    user: { id: string; email: string; name?: string; role: string },
    reply: FastifyReply,
    statusCode = 200
  ) {
    const accessToken = await this.signTokensAndSetRefreshCookie(user, reply);
    return reply.code(statusCode).send({ data: { user: publicUser(user), accessToken } });
  }

  /**
   * Used by the OIDC callback instead of issueTokens: the browser is mid-redirect from the
   * identity provider, not making an XHR, so there's no JSON response to hand the access
   * token to. It's appended to the frontend redirect as a URL fragment instead - fragments
   * are never sent to any server (not logged, not visible to the frontend's own backend),
   * only readable by JS running on the page it lands on, which should read it from
   * location.hash and discard it immediately.
   */
  async completeOidcLogin(user: { id: string; email: string; name?: string; role: string }, reply: FastifyReply, redirectTo: string) {
    const accessToken = await this.signTokensAndSetRefreshCookie(user, reply);
    const target = new URL(redirectTo);
    const allowed = new Set((process.env.CORS_ORIGIN ?? "http://localhost:5173").split(",").map(o => new URL(o.trim()).origin));
    if (!allowed.has(target.origin)) {
      return reply.code(400).send({ message: "Redirect origin not in CORS_ORIGIN allowlist." });
    }
    target.hash = `access_token=${accessToken}`;
    return reply.redirect(target.href);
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

    const passwordValid = await verifyPassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
    if (!user || !passwordValid) {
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

    let payload: { sub: string; email: string; type?: string; jti?: string };
    try {
      payload = request.server.jwt.verify(token);
    } catch {
      return reply.code(401).send({ message: "Invalid or expired refresh token" });
    }

    if (payload.type !== "refresh" || !payload.jti) {
      return reply.code(401).send({ message: "Invalid or expired refresh token" });
    }
    if (await request.server.cache.get(`revoked_jti:${payload.jti}`)) {
      return reply.code(401).send({ message: "Invalid or expired refresh token" });
    }

    const user = await findUserById(payload.sub);
    if (!user) {
      return reply.code(401).send({ message: "Unauthorized" });
    }

    return this.issueTokens(user, reply);
  }

  /** POST /api/auth/logout - cookie-authenticated, so it's behind CSRF protection. */
  async logout(request: FastifyRequest, reply: FastifyReply) {
    const token = request.cookies[authConfig.refreshCookieName];
    if (token) {
      try {
        const payload = request.server.jwt.verify<{ jti?: string }>(token);
        if (payload.jti) {
          // Revoke for the refresh token's own remaining lifetime - that's the only
          // way a stolen-but-not-yet-expired refresh token stops working on logout.
          await request.server.cache.set(`revoked_jti:${payload.jti}`, true, authConfig.refreshCookieMaxAgeSec * 1000);
        }
      } catch {
        // Already invalid/expired - nothing to revoke.
      }
    }
    reply.clearCookie(authConfig.refreshCookieName, { path: "/api/auth" });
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
