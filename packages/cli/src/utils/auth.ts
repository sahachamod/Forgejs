import fs from "fs-extra";
import path from "node:path";
import { authTemplatesDir } from "./paths.js";
import type { DbDriver } from "./database.js";

export const AUTH_STRATEGIES = ["none", "session", "jwt"] as const;
export type AuthStrategy = (typeof AUTH_STRATEGIES)[number];

export const AUTH_STRATEGY_LABELS: Record<AuthStrategy, string> = {
  none: "None - no auth scaffolding",
  session: "Session-based (httpOnly cookie, CSRF protection, server-side expiry)",
  jwt: "JWT (short-lived access token + httpOnly refresh cookie, CSRF on refresh)",
};

const FILES = [
  "plugin.ts",
  "middleware.ts",
  "rbac-middleware.ts",
  "controller.ts",
  "routes.ts",
  "oidc-routes.ts",
  "config.ts",
  "types.d.ts",
  "redis-store.ts",
] as const;

const DEST = {
  "plugin.ts": ["src", "plugins", "auth.ts"],
  "middleware.ts": ["src", "app", "Http", "Middleware", "AuthMiddleware.ts"],
  "rbac-middleware.ts": ["src", "app", "Http", "Middleware", "RbacMiddleware.ts"],
  "controller.ts": ["src", "app", "Http", "Controllers", "Auth", "AuthController.ts"],
  "routes.ts": ["src", "routes", "auth.ts"],
  "oidc-routes.ts": ["src", "routes", "oidc.ts"],
  "config.ts": ["src", "config", "auth.ts"],
  "types.d.ts": ["src", "types", "fastify-auth.d.ts"],
  "redis-store.ts": ["src", "app", "Services", "RedisSessionStore.ts"],
} satisfies Record<(typeof FILES)[number], string[]>;

function replacePlaceholders(content: string, appName: string): string {
  return content.split("__APP_NAME__").join(appName);
}

/**
 * Applies the chosen auth strategy to a freshly-copied project:
 * - writes the auth plugin, middleware, controller, routes, config, and .d.ts files
 * - writes a driver-aware User model
 * - merges deps into apps/api/package.json and appends env vars
 * - wires app.ts (plugin registration) and routes/index.ts (route registration)
 * - for SQL drivers, adds a `users` table migration
 * - copies a small apps/web/src/lib/api.ts helper demonstrating CSRF/JWT usage
 */
export async function applyAuthStrategy(
  targetDir: string,
  appName: string,
  strategy: AuthStrategy,
  dbDriver: DbDriver
): Promise<void> {
  if (strategy === "none") return;

  const strategyDir = path.join(authTemplatesDir, strategy);
  const apiDir = path.join(targetDir, "apps", "api");

  for (const file of FILES) {
    const srcFile = path.join(strategyDir, file);
    if (!(await fs.pathExists(srcFile))) continue;
    let content = replacePlaceholders(await fs.readFile(srcFile, "utf8"), appName);
    const destPath = path.join(apiDir, ...DEST[file]);
    await fs.ensureDir(path.dirname(destPath));
    await fs.writeFile(destPath, content, "utf8");
  }

  const depsSrc = path.join(strategyDir, "deps.json");
  const deps = (await fs.readJSON(depsSrc)) as Record<string, string>;
  const pkgPath = path.join(apiDir, "package.json");
  const pkg = await fs.readJSON(pkgPath);
  pkg.dependencies = { ...pkg.dependencies, ...deps };
  await fs.writeJSON(pkgPath, pkg, { spaces: 2 });

  const envSrc = path.join(strategyDir, "env.txt");
  if (await fs.pathExists(envSrc)) {
    const envSnippet = replacePlaceholders(await fs.readFile(envSrc, "utf8"), appName);
    await fs.appendFile(path.join(apiDir, "env.example"), envSnippet);
  }

  // Wire app.ts: register the auth plugin after cors, before routes.
  const appTsPath = path.join(apiDir, "src", "app.ts");
  let appTs = await fs.readFile(appTsPath, "utf8");
  appTs = appTs
    .replace("// forgejs:plugin-imports", `import { registerAuth } from "./plugins/auth.js";\n// forgejs:plugin-imports`)
    .replace("  // forgejs:plugins", `  await registerAuth(fastify);\n  // forgejs:plugins`);
  await fs.writeFile(appTsPath, appTs, "utf8");

  // Wire routes/index.ts: register auth + OIDC SSO routes, both under /api/auth.
  const routesIndexPath = path.join(apiDir, "src", "routes", "index.ts");
  let routesIndex = await fs.readFile(routesIndexPath, "utf8");
  routesIndex = routesIndex
    .replace(
      "// forgejs:imports",
      `import authRoutes from "./auth.js";\nimport oidcRoutes from "./oidc.js";\n// forgejs:imports`
    )
    .replace(
      "  // forgejs:register",
      `  await fastify.register(authRoutes, { prefix: "/api/auth" });\n  await fastify.register(oidcRoutes, { prefix: "/api/auth" });\n  // forgejs:register`
    );
  await fs.writeFile(routesIndexPath, routesIndex, "utf8");

  await writePasswordHasher(apiDir);
  await writeAuthRequests(apiDir);
  await writeUserModel(apiDir, dbDriver);
  await writeRbacConfig(apiDir);
  await writeAuditLog(apiDir, dbDriver);
  await writeOidcConfig(apiDir);

  if (dbDriver === "postgres" || dbDriver === "mysql" || dbDriver === "sqlite") {
    await writeUsersMigration(apiDir);
    await writeAuditLogMigration(apiDir);
  }

  await writeWebAuthHelper(targetDir, strategy);
}

async function writePasswordHasher(apiDir: string): Promise<void> {
  const src = path.join(authTemplatesDir, "_shared", "PasswordHasher.ts");
  const destDir = path.join(apiDir, "src", "app", "Services");
  await fs.ensureDir(destDir);
  await fs.copy(src, path.join(destDir, "PasswordHasher.ts"));
}

async function writeAuthRequests(apiDir: string): Promise<void> {
  const base = path.join(authTemplatesDir, "_shared", "requests");
  const destDir = path.join(apiDir, "src", "app", "Http", "Requests", "Auth");
  await fs.ensureDir(destDir);
  await fs.copy(base, destDir);
}

async function writeUserModel(apiDir: string, driver: DbDriver): Promise<void> {
  const base = path.join(authTemplatesDir, "_user-model");
  const file = driver === "mongodb" ? "mongodb.ts" : driver === "none" ? "memory.ts" : "sql.ts";
  const content = await fs.readFile(path.join(base, file), "utf8");
  await fs.writeFile(path.join(apiDir, "src", "app", "Models", "User.ts"), content, "utf8");
}

async function writeUsersMigration(apiDir: string): Promise<void> {
  const content = await fs.readFile(path.join(authTemplatesDir, "_user-model", "users-migration.cjs"), "utf8");
  const timestamp = new Date()
    .toISOString()
    .replace(/[-:T]/g, "")
    .slice(0, 14);
  const migrationsDir = path.join(apiDir, "src", "database", "migrations");
  await fs.ensureDir(migrationsDir);
  await fs.writeFile(path.join(migrationsDir, `${timestamp}_create-users-table.cjs`), content, "utf8");
}

async function writeRbacConfig(apiDir: string): Promise<void> {
  const src = path.join(authTemplatesDir, "_shared", "rbac.ts");
  const destDir = path.join(apiDir, "src", "config");
  await fs.ensureDir(destDir);
  await fs.copy(src, path.join(destDir, "rbac.ts"));
}

async function writeOidcConfig(apiDir: string): Promise<void> {
  const src = path.join(authTemplatesDir, "_shared", "oidc.ts");
  const destDir = path.join(apiDir, "src", "config");
  await fs.ensureDir(destDir);
  await fs.copy(src, path.join(destDir, "oidc.ts"));
}

async function writeAuditLog(apiDir: string, driver: DbDriver): Promise<void> {
  const base = path.join(authTemplatesDir, "_audit-log");
  const file = driver === "mongodb" ? "mongodb.ts" : driver === "none" ? "memory.ts" : "sql.ts";
  await fs.copy(path.join(base, file), path.join(apiDir, "src", "app", "Models", "AuditLog.ts"));

  const loggerSrc = path.join(authTemplatesDir, "_shared", "AuditLogger.ts");
  const loggerDestDir = path.join(apiDir, "src", "app", "Services");
  await fs.ensureDir(loggerDestDir);
  await fs.copy(loggerSrc, path.join(loggerDestDir, "AuditLogger.ts"));
}

async function writeAuditLogMigration(apiDir: string): Promise<void> {
  const content = await fs.readFile(path.join(authTemplatesDir, "_audit-log", "audit-logs-migration.cjs"), "utf8");
  const migrationsDir = path.join(apiDir, "src", "database", "migrations");
  await fs.ensureDir(migrationsDir);
  // One second after "now" so it always sorts after the users migration's timestamp,
  // even when both are written within the same clock tick.
  const timestamp = new Date(Date.now() + 1000)
    .toISOString()
    .replace(/[-:T]/g, "")
    .slice(0, 14);
  await fs.writeFile(path.join(migrationsDir, `${timestamp}_create-audit-logs-table.cjs`), content, "utf8");
}

async function writeWebAuthHelper(targetDir: string, strategy: AuthStrategy): Promise<void> {
  const srcFile = path.join(authTemplatesDir, strategy, "web-api-client.ts");
  if (!(await fs.pathExists(srcFile))) return;
  const destDir = path.join(targetDir, "apps", "web", "src", "lib");
  await fs.ensureDir(destDir);
  await fs.copy(srcFile, path.join(destDir, "auth-client.ts"));
}
