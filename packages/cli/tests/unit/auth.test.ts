import fs from "fs-extra";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { applyAuthStrategy, AUTH_STRATEGIES } from "../../src/utils/auth.js";
import { createProjectFixture, removeFixture } from "../helpers.js";

const NON_NONE_STRATEGIES = AUTH_STRATEGIES.filter((s) => s !== "none");

describe("applyAuthStrategy", () => {
  const fixtures: string[] = [];

  afterEach(async () => {
    await Promise.all(fixtures.splice(0).map(removeFixture));
  });

  async function fixture() {
    const dir = await createProjectFixture();
    fixtures.push(dir);
    return dir;
  }

  it("does nothing for strategy 'none'", async () => {
    const targetDir = await fixture();
    const appTsBefore = await fs.readFile(path.join(targetDir, "apps", "api", "src", "app.ts"), "utf8");

    await applyAuthStrategy(targetDir, "demo-app", "none", "sqlite");

    expect(await fs.readFile(path.join(targetDir, "apps", "api", "src", "app.ts"), "utf8")).toBe(appTsBefore);
    expect(await fs.pathExists(path.join(targetDir, "apps", "api", "src", "plugins", "auth.ts"))).toBe(false);
  });

  it.each(NON_NONE_STRATEGIES)("wires app.ts and routes/index.ts for strategy %s", async (strategy) => {
    const targetDir = await fixture();
    await applyAuthStrategy(targetDir, "demo-app", strategy, "sqlite");

    const appTs = await fs.readFile(path.join(targetDir, "apps", "api", "src", "app.ts"), "utf8");
    expect(appTs).toContain('import { registerAuth } from "./plugins/auth.js";');
    expect(appTs).toContain("await registerAuth(fastify);");

    const routesIndex = await fs.readFile(path.join(targetDir, "apps", "api", "src", "routes", "index.ts"), "utf8");
    expect(routesIndex).toContain('import authRoutes from "./auth.js";');
    expect(routesIndex).toContain('await fastify.register(authRoutes, { prefix: "/api/auth" });');
  });

  it.each(NON_NONE_STRATEGIES)("writes the auth plugin/controller/routes for strategy %s", async (strategy) => {
    const targetDir = await fixture();
    await applyAuthStrategy(targetDir, "demo-app", strategy, "sqlite");

    const apiDir = path.join(targetDir, "apps", "api");
    for (const relPath of [
      ["src", "plugins", "auth.ts"],
      ["src", "app", "Http", "Middleware", "AuthMiddleware.ts"],
      ["src", "app", "Http", "Controllers", "Auth", "AuthController.ts"],
      ["src", "routes", "auth.ts"],
      ["src", "config", "auth.ts"],
    ]) {
      expect(await fs.pathExists(path.join(apiDir, ...relPath)), relPath.join("/")).toBe(true);
    }
  });

  it.each(NON_NONE_STRATEGIES)("merges auth dependencies into apps/api/package.json for strategy %s", async (strategy) => {
    const targetDir = await fixture();
    const pkgPath = path.join(targetDir, "apps", "api", "package.json");
    const before = await fs.readJSON(pkgPath);

    await applyAuthStrategy(targetDir, "demo-app", strategy, "sqlite");

    const after = await fs.readJSON(pkgPath);
    for (const dep of Object.keys(before.dependencies)) {
      expect(after.dependencies).toHaveProperty(dep);
    }
  });

  it.each([
    ["postgres", "sql.ts"],
    ["mysql", "sql.ts"],
    ["sqlite", "sql.ts"],
    ["mongodb", "mongodb.ts"],
    ["none", "memory.ts"],
  ] as const)("picks the %s-appropriate User model (source: %s)", async (driver, expectedSourceFile) => {
    const targetDir = await fixture();
    await applyAuthStrategy(targetDir, "demo-app", "jwt", driver);

    const userModel = await fs.readFile(path.join(targetDir, "apps", "api", "src", "app", "Models", "User.ts"), "utf8");
    const { authTemplatesDir } = await import("../../src/utils/paths.js");
    const expected = await fs.readFile(path.join(authTemplatesDir, "_user-model", expectedSourceFile), "utf8");
    expect(userModel).toBe(expected);
  });

  it.each(["postgres", "mysql", "sqlite"] as const)("writes users + audit_logs migrations for SQL driver %s", async (driver) => {
    const targetDir = await fixture();
    await applyAuthStrategy(targetDir, "demo-app", "jwt", driver);

    const migrationsDir = path.join(targetDir, "apps", "api", "src", "database", "migrations");
    const files = await fs.readdir(migrationsDir);
    expect(files.some((f) => f.endsWith("_create-users-table.cjs"))).toBe(true);
    expect(files.some((f) => f.endsWith("_create-audit-logs-table.cjs"))).toBe(true);
  });

  it.each(["mongodb", "none"] as const)("writes no SQL migrations for non-SQL driver %s", async (driver) => {
    const targetDir = await fixture();
    await applyAuthStrategy(targetDir, "demo-app", "jwt", driver);

    // The migrations/ dir ships empty (just a .gitkeep) in the base template
    // regardless of driver - only the generated files inside should differ.
    const migrationsDir = path.join(targetDir, "apps", "api", "src", "database", "migrations");
    const files = await fs.readdir(migrationsDir);
    expect(files.some((f) => f.endsWith("_create-users-table.cjs"))).toBe(false);
    expect(files.some((f) => f.endsWith("_create-audit-logs-table.cjs"))).toBe(false);
  });

  it.each(NON_NONE_STRATEGIES)("copies the web auth-client helper into apps/web for strategy %s", async (strategy) => {
    const targetDir = await fixture();
    await applyAuthStrategy(targetDir, "demo-app", strategy, "sqlite");

    expect(await fs.pathExists(path.join(targetDir, "apps", "web", "src", "lib", "auth-client.ts"))).toBe(true);
  });
});
