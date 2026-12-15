import type { FastifyInstance } from "fastify";

interface CacheEntry {
  value: unknown;
  expiresAt: number;
}

/**
 * In-memory TTL cache - fine for a single process, not shared across
 * instances or persisted across restarts. For multi-process/distributed
 * caching, swap this for Redis.
 */
class Cache {
  private store = new Map<string, CacheEntry>();

  get<T>(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlMs = 60_000): void {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  forget(key: string): void {
    this.store.delete(key);
  }

  async remember<T>(key: string, ttlMs: number, resolve: () => Promise<T>): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== undefined) return cached;
    const value = await resolve();
    this.set(key, value, ttlMs);
    return value;
  }
}

declare module "fastify" {
  interface FastifyInstance {
    cache: Cache;
  }
}

export async function registerCache(fastify: FastifyInstance) {
  fastify.decorate("cache", new Cache());
}
