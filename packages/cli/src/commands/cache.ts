import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const CACHE_CONFIG = `export type CacheDriver = "memory" | "redis";

export interface CacheConfig {
  driver: CacheDriver;
  ttl: number;
  redis: { url: string };
}

export const cacheConfig: CacheConfig = {
  driver: (process.env.CACHE_DRIVER as CacheDriver) ?? "memory",
  ttl: Number(process.env.CACHE_TTL ?? 300),
  redis: {
    url: process.env.REDIS_URL ?? "redis://localhost:6379",
  },
};
`;

const CACHE_SERVICE = `import { cacheConfig } from "../../config/cache.js";

const memoryStore = new Map<string, { value: string; expiresAt: number }>();

export class Cache {
  private static redis: import("ioredis").default | null = null;

  private static async getRedis() {
    if (!Cache.redis) {
      const { default: Redis } = await import("ioredis");
      Cache.redis = new Redis(cacheConfig.redis.url);
    }
    return Cache.redis;
  }

  static async get<T = unknown>(key: string): Promise<T | null> {
    if (cacheConfig.driver === "redis") {
      const redis = await Cache.getRedis();
      const val = await redis.get(\`cache:\${key}\`);
      return val ? JSON.parse(val) : null;
    }
    const entry = memoryStore.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      memoryStore.delete(key);
      return null;
    }
    return JSON.parse(entry.value);
  }

  static async set(key: string, value: unknown, ttl?: number): Promise<void> {
    const seconds = ttl ?? cacheConfig.ttl;
    const serialized = JSON.stringify(value);
    if (cacheConfig.driver === "redis") {
      const redis = await Cache.getRedis();
      await redis.set(\`cache:\${key}\`, serialized, "EX", seconds);
      return;
    }
    memoryStore.set(key, { value: serialized, expiresAt: Date.now() + seconds * 1000 });
  }

  static async forget(key: string): Promise<void> {
    if (cacheConfig.driver === "redis") {
      const redis = await Cache.getRedis();
      await redis.del(\`cache:\${key}\`);
      return;
    }
    memoryStore.delete(key);
  }

  static async flush(): Promise<void> {
    if (cacheConfig.driver === "redis") {
      const redis = await Cache.getRedis();
      const keys = await redis.keys("cache:*");
      if (keys.length > 0) await redis.del(...keys);
      return;
    }
    memoryStore.clear();
  }

  static async remember<T>(key: string, ttl: number, factory: () => Promise<T>): Promise<T> {
    const cached = await Cache.get<T>(key);
    if (cached !== null) return cached;
    const value = await factory();
    await Cache.set(key, value, ttl);
    return value;
  }
}
`;

const ENV_VARS = `
# ── Cache ────────────────────────────────────────────────────────────
CACHE_DRIVER=memory
CACHE_TTL=300
# REDIS_URL=redis://localhost:6379
`;

export function registerCacheCommand(program: Command) {
  program
    .command("cache:init")
    .description("Add a caching layer (in-memory + Redis) to this project")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const configPath = path.join(srcDir, "config", "cache.ts");
      if (await fs.pathExists(configPath)) {
        log.warn("Cache already initialized (config/cache.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(configPath));
      await fs.writeFile(configPath, CACHE_CONFIG, "utf8");
      log.success("Created apps/api/src/config/cache.ts");

      const servicePath = path.join(srcDir, "app", "Services", "Cache.ts");
      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, CACHE_SERVICE, "utf8");
      log.success("Created apps/api/src/app/Services/Cache.ts");

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("CACHE_DRIVER")) {
          await fs.appendFile(envPath, ENV_VARS);
          log.success("Added cache env vars to .env.example");
        }
      }

      const envFile = path.join(apiRoot, ".env");
      if (await fs.pathExists(envFile)) {
        const existing = await fs.readFile(envFile, "utf8");
        if (!existing.includes("CACHE_DRIVER")) {
          await fs.appendFile(envFile, ENV_VARS);
        }
      }

      log.title("Cache initialized!");
      console.log("  Memory driver: in-process Map (no dependencies)");
      console.log("  Redis driver:  set CACHE_DRIVER=redis + REDIS_URL");
      console.log("");
      console.log("  Usage:");
      console.log('    import { Cache } from "../app/Services/Cache.js";');
      console.log('    await Cache.set("users:all", users, 60);');
      console.log('    const cached = await Cache.get("users:all");');
      console.log('    const value = await Cache.remember("key", 300, async () => fetchData());');
      console.log("");
      console.log("  For Redis: npm install ioredis");
    });
}
