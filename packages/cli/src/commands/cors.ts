import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const CORS_PLUGIN = `import type { FastifyInstance } from "fastify";
import cors from "@fastify/cors";

export default async function corsPlugin(fastify: FastifyInstance) {
  const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:5173")
    .split(",")
    .map((s) => s.trim());

  await fastify.register(cors, {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"), false);
      }
    },
    methods: (process.env.CORS_METHODS ?? "GET,POST,PUT,PATCH,DELETE,OPTIONS").split(","),
    allowedHeaders: (process.env.CORS_HEADERS ?? "Content-Type,Authorization").split(","),
    credentials: process.env.CORS_CREDENTIALS === "true",
    maxAge: Number(process.env.CORS_MAX_AGE ?? 86400),
  });
}
`;

const ENV_VARS = `
# ── CORS ────────────────────────────────────────────────────────────
CORS_ORIGINS=http://localhost:5173
CORS_METHODS=GET,POST,PUT,PATCH,DELETE,OPTIONS
CORS_HEADERS=Content-Type,Authorization
CORS_CREDENTIALS=true
CORS_MAX_AGE=86400
`;

export function registerCorsCommand(program: Command) {
  program
    .command("cors:init")
    .description("Add CORS configuration (@fastify/cors) with env-based origins")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const pluginPath = path.join(srcDir, "plugins", "cors.ts");
      if (await fs.pathExists(pluginPath)) {
        log.warn("CORS already initialized (plugins/cors.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(pluginPath));
      await fs.writeFile(pluginPath, CORS_PLUGIN, "utf8");
      log.success("Created apps/api/src/plugins/cors.ts");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = { ...pkg.dependencies, "@fastify/cors": "^10.0.0" };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added @fastify/cors to apps/api/package.json");
      }

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("CORS_ORIGINS")) {
          await fs.appendFile(envPath, ENV_VARS);
        }
      }
      const envFile = path.join(apiRoot, ".env");
      if (await fs.pathExists(envFile)) {
        const existing = await fs.readFile(envFile, "utf8");
        if (!existing.includes("CORS_ORIGINS")) {
          await fs.appendFile(envFile, ENV_VARS);
        }
      }

      log.title("CORS initialized!");
      console.log("  Plugin:   apps/api/src/plugins/cors.ts");
      console.log("  Default:  allows http://localhost:5173");
      console.log("");
      console.log("  Register in your app:");
      console.log('    import corsPlugin from "./plugins/cors.js";');
      console.log("    await app.register(corsPlugin);");
      console.log("");
      console.log("  Production: set CORS_ORIGINS=https://yourdomain.com");
    });
}
