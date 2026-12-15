import cookie from "@fastify/cookie";
import session from "@fastify/session";
import csrfProtection from "@fastify/csrf-protection";
import type { FastifyInstance } from "fastify";
import { authConfig } from "../config/auth.js";

/**
 * Session-based auth: an httpOnly, signed cookie holds a session id; the
 * session itself (currently just `userId`) lives server-side in the default
 * in-memory store. `rolling: true` extends the cookie's expiry on every
 * request, so an idle session still expires after sessionMaxAgeMs.
 *
 * Swap the in-memory store for Redis/Postgres in production - it leaks
 * memory and won't survive a restart or scale past one process.
 */
export async function registerAuth(fastify: FastifyInstance) {
  await fastify.register(cookie);

  await fastify.register(session, {
    secret: authConfig.sessionSecret,
    cookie: {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: "lax",
      maxAge: authConfig.sessionMaxAgeMs,
    },
    rolling: true,
  });

  await fastify.register(csrfProtection, { sessionPlugin: "@fastify/session" });
}
