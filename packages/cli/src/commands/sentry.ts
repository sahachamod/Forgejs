import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const SENTRY_PLUGIN = `import type { FastifyInstance } from "fastify";
import * as Sentry from "@sentry/node";

export function initSentry() {
  if (!process.env.SENTRY_DSN) return;

  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV ?? "development",
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    profilesSampleRate: Number(process.env.SENTRY_PROFILES_SAMPLE_RATE ?? 0.1),
  });
}

export default async function sentryPlugin(fastify: FastifyInstance) {
  if (!process.env.SENTRY_DSN) {
    fastify.log.warn("SENTRY_DSN not set — error tracking disabled");
    return;
  }

  fastify.addHook("onRequest", (request, _reply, done) => {
    Sentry.setContext("request", {
      method: request.method,
      url: request.url,
      ip: request.ip,
      userAgent: request.headers["user-agent"],
    });
    done();
  });

  fastify.addHook("onError", (_request, _reply, error, done) => {
    Sentry.captureException(error);
    done();
  });

  fastify.addHook("onClose", async () => {
    await Sentry.close(2000);
  });

  fastify.log.info("Sentry error tracking enabled");
}
`;

const SENTRY_CLIENT = `import * as Sentry from "@sentry/react";

export function initSentryClient() {
  if (!import.meta.env.VITE_SENTRY_DSN) return;

  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({ maskAllText: false, blockAllMedia: false }),
    ],
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  });
}

export const SentryErrorBoundary = Sentry.ErrorBoundary;
`;

const ENV_VARS = `
# ── Sentry ──────────────────────────────────────────────────────────
# SENTRY_DSN=https://xxxx@o0.ingest.sentry.io/0
# SENTRY_TRACES_SAMPLE_RATE=0.1
# SENTRY_PROFILES_SAMPLE_RATE=0.1
`;

export function registerSentryCommand(program: Command) {
  program
    .command("sentry:init")
    .description("Add Sentry error tracking and performance monitoring (API + Web)")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const pluginPath = path.join(srcDir, "plugins", "sentry.ts");
      if (await fs.pathExists(pluginPath)) {
        log.warn("Sentry already initialized (plugins/sentry.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(pluginPath));
      await fs.writeFile(pluginPath, SENTRY_PLUGIN, "utf8");
      log.success("Created apps/api/src/plugins/sentry.ts");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = { ...pkg.dependencies, "@sentry/node": "^8.0.0" };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added @sentry/node to apps/api/package.json");
      }

      const webDir = path.join(root, "apps", "web");
      if (await fs.pathExists(webDir)) {
        const clientPath = path.join(webDir, "src", "lib", "sentry.ts");
        await fs.ensureDir(path.dirname(clientPath));
        await fs.writeFile(clientPath, SENTRY_CLIENT, "utf8");
        log.success("Created apps/web/src/lib/sentry.ts");

        const webPkgPath = path.join(webDir, "package.json");
        if (await fs.pathExists(webPkgPath)) {
          const pkg = await fs.readJSON(webPkgPath);
          pkg.dependencies = { ...pkg.dependencies, "@sentry/react": "^8.0.0" };
          await fs.writeJSON(webPkgPath, pkg, { spaces: 2 });
          log.success("Added @sentry/react to apps/web/package.json");
        }
      }

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("SENTRY_DSN")) {
          await fs.appendFile(envPath, ENV_VARS);
        }
      }
      const envFile = path.join(apiRoot, ".env");
      if (await fs.pathExists(envFile)) {
        const existing = await fs.readFile(envFile, "utf8");
        if (!existing.includes("SENTRY_DSN")) {
          await fs.appendFile(envFile, ENV_VARS);
        }
      }

      log.title("Sentry initialized!");
      console.log("  API plugin:   apps/api/src/plugins/sentry.ts");
      console.log("  Web client:   apps/web/src/lib/sentry.ts");
      console.log("");
      console.log("  API setup (in bootstrap):");
      console.log('    import { initSentry } from "./plugins/sentry.js";');
      console.log('    import sentryPlugin from "./plugins/sentry.js";');
      console.log("    initSentry();");
      console.log("    await app.register(sentryPlugin);");
      console.log("");
      console.log("  Web setup (in main.tsx):");
      console.log('    import { initSentryClient } from "./lib/sentry";');
      console.log("    initSentryClient();");
      console.log("");
      console.log("  Set SENTRY_DSN in your .env to enable.");
    });
}
