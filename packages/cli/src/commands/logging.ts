import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const LOG_CONFIG = `import type { FastifyInstance } from "fastify";

export interface LogConfig {
  level: string;
  pretty: boolean;
  file?: string;
}

export const logConfig: LogConfig = {
  level: process.env.LOG_LEVEL ?? "info",
  pretty: process.env.LOG_PRETTY === "true" || process.env.NODE_ENV !== "production",
  file: process.env.LOG_FILE || undefined,
};

export function buildLoggerOptions() {
  const targets: Array<{ target: string; options: Record<string, unknown>; level: string }> = [];

  if (logConfig.pretty) {
    targets.push({
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:HH:MM:ss",
        ignore: "pid,hostname",
      },
      level: logConfig.level,
    });
  } else {
    targets.push({
      target: "pino/file",
      options: { destination: 1 },
      level: logConfig.level,
    });
  }

  if (logConfig.file) {
    targets.push({
      target: "pino/file",
      options: { destination: logConfig.file, mkdir: true },
      level: logConfig.level,
    });
  }

  return {
    level: logConfig.level,
    transport: { targets },
  };
}

export function registerRequestLogger(fastify: FastifyInstance) {
  fastify.addHook("onResponse", (request, reply, done) => {
    const duration = reply.elapsedTime?.toFixed(1) ?? "?";
    request.log.info(
      { method: request.method, url: request.url, statusCode: reply.statusCode, duration: \`\${duration}ms\` },
      \`\${request.method} \${request.url} \${reply.statusCode} \${duration}ms\`
    );
    done();
  });
}
`;

const ENV_VARS = `
# ── Logging ─────────────────────────────────────────────────────────
LOG_LEVEL=info
LOG_PRETTY=true
# LOG_FILE=logs/app.log
`;

export function registerLogCommand(program: Command) {
  program
    .command("log:init")
    .description("Set up structured logging with Pino (pretty dev + JSON prod + file rotation)")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const configPath = path.join(srcDir, "config", "logger.ts");
      if (await fs.pathExists(configPath)) {
        log.warn("Logger already initialized (config/logger.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(configPath));
      await fs.writeFile(configPath, LOG_CONFIG, "utf8");
      log.success("Created apps/api/src/config/logger.ts");

      const logsDir = path.join(apiRoot, "logs");
      await fs.ensureDir(logsDir);
      await fs.writeFile(path.join(logsDir, ".gitkeep"), "", "utf8");
      const gitignorePath = path.join(logsDir, ".gitignore");
      if (!(await fs.pathExists(gitignorePath))) {
        await fs.writeFile(gitignorePath, "*.log\n", "utf8");
      }
      log.success("Created apps/api/logs/ (gitignored)");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = { ...pkg.dependencies, "pino-pretty": "^13.0.0" };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added pino-pretty to apps/api/package.json");
      }

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("LOG_LEVEL")) {
          await fs.appendFile(envPath, ENV_VARS);
        }
      }
      const envFile = path.join(apiRoot, ".env");
      if (await fs.pathExists(envFile)) {
        const existing = await fs.readFile(envFile, "utf8");
        if (!existing.includes("LOG_LEVEL")) {
          await fs.appendFile(envFile, ENV_VARS);
        }
      }

      log.title("Logging initialized!");
      console.log("  Config:   apps/api/src/config/logger.ts");
      console.log("  Logs dir: apps/api/logs/ (gitignored)");
      console.log("");
      console.log("  Usage in your Fastify bootstrap:");
      console.log('    import { buildLoggerOptions, registerRequestLogger } from "./config/logger.js";');
      console.log("    const app = Fastify({ logger: buildLoggerOptions() });");
      console.log("    registerRequestLogger(app);");
      console.log("");
      console.log("  Dev: pretty-printed colored output");
      console.log("  Prod: structured JSON (pipe to Datadog/ELK/Loki)");
      console.log("  File: set LOG_FILE=logs/app.log for disk logging");
    });
}
