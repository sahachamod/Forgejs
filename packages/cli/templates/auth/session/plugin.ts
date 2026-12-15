import { Redis } from "ioredis";
import cookie from "@fastify/cookie";
import session from "@fastify/session";
import csrfProtection from "@fastify/csrf-protection";
import type { FastifyInstance } from "fastify";
import { authConfig } from "../config/auth.js";
import { RedisSessionStore } from "../app/Services/RedisSessionStore.js";

/**
 * Session-based auth: an httpOnly, signed cookie holds a session id; the
 * session itself (currently just `userId`) lives server-side in Redis, shared
 * across every API instance (Redis is already a hard dependency - the job
 * queue and cache need it too), so `--auth session` scales horizontally and
 * survives a restart. `rolling: true` extends the cookie's expiry on every
 * request, so an idle session still expires after sessionMaxAgeMs.
 */
export async function registerAuth(fastify: FastifyInstance) {
  await fastify.register(cookie);

  const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", { lazyConnect: true });
  await redis.connect();
  fastify.addHook("onClose", async () => {
    await redis.quit();
  });

  await fastify.register(session, {
    secret: authConfig.sessionSecret,
    cookie: {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: "lax",
      maxAge: authConfig.sessionMaxAgeMs,
    },
    rolling: true,
    store: new RedisSessionStore(redis, Math.ceil(authConfig.sessionMaxAgeMs / 1000)),
  });

  await fastify.register(csrfProtection, { sessionPlugin: "@fastify/session" });
}
