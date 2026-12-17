import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const RATE_LIMIT_PLUGIN = `import type { FastifyInstance } from "fastify";
import rateLimit from "@fastify/rate-limit";

export default async function rateLimitPlugin(fastify: FastifyInstance) {
  await fastify.register(rateLimit, {
    max: Number(process.env.RATE_LIMIT_MAX ?? 100),
    timeWindow: process.env.RATE_LIMIT_WINDOW ?? "1 minute",
    allowList: (process.env.RATE_LIMIT_ALLOWLIST ?? "").split(",").filter(Boolean),
    keyGenerator: (request) => {
      return request.headers["x-forwarded-for"]?.toString().split(",")[0]
        ?? request.ip;
    },
    errorResponseBuilder: (_request, context) => ({
      statusCode: 429,
      error: "Too Many Requests",
      message: \`Rate limit exceeded. Try again in \${Math.ceil(context.ttl / 1000)} seconds.\`,
      retryAfter: Math.ceil(context.ttl / 1000),
    }),
  });

  fastify.log.info(
    \`Rate limiting: \${process.env.RATE_LIMIT_MAX ?? 100} requests per \${process.env.RATE_LIMIT_WINDOW ?? "1 minute"}\`
  );
}
`;

const ENV_VARS = `
# ── Rate Limiting ───────────────────────────────────────────────────
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=1 minute
# RATE_LIMIT_ALLOWLIST=127.0.0.1,::1
`;

export function registerRateLimitCommand(program: Command) {
  program
    .command("rate-limit:init")
    .description("Add API rate limiting (@fastify/rate-limit) with configurable limits")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const pluginPath = path.join(srcDir, "plugins", "rate-limit.ts");
      if (await fs.pathExists(pluginPath)) {
        log.warn("Rate limiting already initialized (plugins/rate-limit.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(pluginPath));
      await fs.writeFile(pluginPath, RATE_LIMIT_PLUGIN, "utf8");
      log.success("Created apps/api/src/plugins/rate-limit.ts");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = { ...pkg.dependencies, "@fastify/rate-limit": "^10.0.0" };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added @fastify/rate-limit to apps/api/package.json");
      }

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("RATE_LIMIT_MAX")) {
          await fs.appendFile(envPath, ENV_VARS);
        }
      }
      const envFile = path.join(apiRoot, ".env");
      if (await fs.pathExists(envFile)) {
        const existing = await fs.readFile(envFile, "utf8");
        if (!existing.includes("RATE_LIMIT_MAX")) {
          await fs.appendFile(envFile, ENV_VARS);
        }
      }

      log.title("Rate limiting initialized!");
      console.log("  Plugin:  apps/api/src/plugins/rate-limit.ts");
      console.log("  Default: 100 requests per minute");
      console.log("");
      console.log("  Register in your app:");
      console.log('    import rateLimitPlugin from "./plugins/rate-limit.js";');
      console.log("    await app.register(rateLimitPlugin);");
      console.log("");
      console.log("  Per-route override:");
      console.log('    fastify.get("/heavy", { config: { rateLimit: { max: 10 } } }, handler);');
    });
}
