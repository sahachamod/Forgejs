import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, readProjectConfig } from "../utils/project.js";

function healthPlugin(driver: string): string {
  const dbCheck =
    driver === "none"
      ? ""
      : `
    async function checkDatabase(): Promise<{ ok: boolean; latency: number }> {
      const start = Date.now();
      try {
        ${
          driver === "mongodb"
            ? `const { MongoClient } = await import("mongodb");
        const client = new MongoClient(process.env.DATABASE_URL ?? "");
        await client.db().admin().ping();
        await client.close();`
            : `const knex = (await import("knex")).default({ client: "${driver === "postgres" ? "pg" : driver}", connection: process.env.DATABASE_URL });
        await knex.raw("SELECT 1");
        await knex.destroy();`
        }
        return { ok: true, latency: Date.now() - start };
      } catch {
        return { ok: false, latency: Date.now() - start };
      }
    }`;

  const redisCheck = `
    async function checkRedis(): Promise<{ ok: boolean; latency: number }> {
      const start = Date.now();
      try {
        const { default: Redis } = await import("ioredis");
        const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379");
        await redis.ping();
        redis.disconnect();
        return { ok: true, latency: Date.now() - start };
      } catch {
        return { ok: false, latency: Date.now() - start };
      }
    }`;

  return `import type { FastifyInstance } from "fastify";

export default async function healthPlugin(fastify: FastifyInstance) {
  const startedAt = new Date().toISOString();
${dbCheck}
${redisCheck}

  fastify.get("/api/health", async (_request, reply) => {
    const checks: Record<string, { ok: boolean; latency: number }> = {};
${driver !== "none" ? '    checks.database = await checkDatabase();' : ""}
    try { checks.redis = await checkRedis(); } catch { checks.redis = { ok: false, latency: 0 }; }

    const diskFree = await getDiskFree();
    const memUsage = process.memoryUsage();

    const allOk = Object.values(checks).every((c) => c.ok);

    reply.code(allOk ? 200 : 503).send({
      status: allOk ? "healthy" : "degraded",
      uptime: process.uptime(),
      startedAt,
      version: process.env.npm_package_version ?? "unknown",
      checks,
      system: {
        memory: {
          rss: formatBytes(memUsage.rss),
          heapUsed: formatBytes(memUsage.heapUsed),
          heapTotal: formatBytes(memUsage.heapTotal),
        },
        diskFree,
      },
    });
  });

  fastify.get("/api/health/live", async () => ({ status: "ok" }));
  fastify.get("/api/health/ready", async (_req, reply) => {
    const checks: Record<string, { ok: boolean; latency: number }> = {};
${driver !== "none" ? '    checks.database = await checkDatabase();' : ""}
    const allOk = Object.values(checks).every((c) => c.ok);
    reply.code(allOk ? 200 : 503).send({ ready: allOk, checks });
  });
}

function formatBytes(bytes: number): string {
  return \`\${(bytes / 1024 / 1024).toFixed(1)} MB\`;
}

async function getDiskFree(): Promise<string> {
  try {
    const { execSync } = await import("node:child_process");
    const output = execSync("df -h / | tail -1", { encoding: "utf8" });
    const parts = output.trim().split(/\\s+/);
    return parts[3] ?? "unknown";
  } catch {
    return "unknown";
  }
}
`;
}

export function registerHealthCommand(program: Command) {
  program
    .command("health:init")
    .description("Add health check endpoints with DB, Redis, and system probes")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const srcDir = apiSrcDir(root);

      const pluginPath = path.join(srcDir, "plugins", "health.ts");
      if (await fs.pathExists(pluginPath)) {
        log.warn("Health checks already initialized (plugins/health.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(pluginPath));
      await fs.writeFile(pluginPath, healthPlugin(config.database.driver), "utf8");
      log.success("Created apps/api/src/plugins/health.ts");

      log.title("Health checks initialized!");
      console.log("  Endpoints:");
      console.log("    GET /api/health       — Full health with DB, Redis, memory, disk");
      console.log("    GET /api/health/live   — Liveness probe (always 200)");
      console.log("    GET /api/health/ready  — Readiness probe (checks DB)");
      console.log("");
      console.log("  Register in your app:");
      console.log('    import healthPlugin from "./plugins/health.js";');
      console.log("    await app.register(healthPlugin);");
    });
}
