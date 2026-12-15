import { Redis } from "ioredis";
import type { FastifyInstance } from "fastify";

/**
 * Redis-backed cache - shared across every process/instance, unlike an
 * in-memory Map. Point REDIS_URL at a real Redis before running more than
 * one API instance.
 */
class Cache {
  constructor(private redis: Redis) {}

  async get<T>(key: string): Promise<T | undefined> {
    const raw = await this.redis.get(key);
    return raw === null ? undefined : (JSON.parse(raw) as T);
  }

  async set<T>(key: string, value: T, ttlMs = 60_000): Promise<void> {
    await this.redis.set(key, JSON.stringify(value), "PX", ttlMs);
  }

  async forget(key: string): Promise<void> {
    await this.redis.del(key);
  }

  async remember<T>(key: string, ttlMs: number, resolve: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== undefined) return cached;
    const value = await resolve();
    await this.set(key, value, ttlMs);
    return value;
  }
}

declare module "fastify" {
  interface FastifyInstance {
    cache: Cache;
  }
}

export async function registerCache(fastify: FastifyInstance) {
  const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", { lazyConnect: true });
  await redis.connect();
  fastify.decorate("cache", new Cache(redis));
  fastify.addHook("onClose", async () => {
    await redis.quit();
  });
}
