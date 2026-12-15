import cookie from "@fastify/cookie";
import jwt from "@fastify/jwt";
import csrfProtection from "@fastify/csrf-protection";
import type { FastifyInstance } from "fastify";
import { authConfig } from "../config/auth.js";

/**
 * JWT auth: a short-lived access token is returned in the response body
 * (the client keeps it in memory and sends it as `Authorization: Bearer`),
 * and a long-lived refresh token lives only in an httpOnly cookie scoped to
 * /api/auth (not just /refresh - logout needs to see it too, to revoke it).
 * Because /refresh and /logout are both cookie-authenticated, they're the
 * only places CSRF protection is actually needed in this strategy - bearer-
 * token requests carry no ambient browser authority, so they don't need it.
 */
export async function registerAuth(fastify: FastifyInstance) {
  await fastify.register(cookie);

  await fastify.register(jwt, {
    secret: authConfig.jwtSecret,
    sign: { expiresIn: authConfig.accessTokenTtl },
  });

  await fastify.register(csrfProtection, { sessionPlugin: "@fastify/cookie" });
}
