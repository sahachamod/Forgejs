import fs from "fs-extra";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { applyDbDriver, DB_DRIVERS, isSqlDriver, type DbDriver } from "../../src/utils/database.js";
import { createProjectFixture, removeFixture } from "../helpers.js";

describe("applyDbDriver", () => {
  const fixtures: string[] = [];

  afterEach(async () => {
    await Promise.all(fixtures.splice(0).map(removeFixture));
  });

  async function fixture() {
    const dir = await createProjectFixture();
    fixtures.push(dir);
    return dir;
  }

  it.each(DB_DRIVERS)("writes a working config/database.ts for %s", async (driver: DbDriver) => {
    const targetDir = await fixture();
    await applyDbDriver(targetDir, "demo-app", driver);

    const dbTs = await fs.readFile(path.join(targetDir, "apps", "api", "src", "config", "database.ts"), "utf8");
    expect(dbTs).not.toContain("__APP_NAME__");
    expect(dbTs.length).toBeGreaterThan(0);
  });

  it.each(DB_DRIVERS.filter(isSqlDriver))("writes knexfile.cjs for SQL driver %s", async (driver) => {
    const targetDir = await fixture();
    await applyDbDriver(targetDir, "demo-app", driver);

    const knexfile = await fs.readFile(path.join(targetDir, "apps", "api", "knexfile.cjs"), "utf8");
    expect(knexfile).not.toContain("__APP_NAME__");
  });

  it("does not write knexfile.cjs for mongodb or none", async () => {
    for (const driver of ["mongodb", "none"] as const) {
      const targetDir = await fixture();
      await applyDbDriver(targetDir, "demo-app", driver);
      expect(await fs.pathExists(path.join(targetDir, "apps", "api", "knexfile.cjs"))).toBe(false);
    }
  });

  it.each(DB_DRIVERS.filter(isSqlDriver))("copies the shared Model.ts for SQL driver %s", async (driver) => {
    const targetDir = await fixture();
    await applyDbDriver(targetDir, "demo-app", driver);
    expect(await fs.pathExists(path.join(targetDir, "apps", "api", "src", "app", "Models", "Model.ts"))).toBe(true);
  });

  it("does not write Models/Model.ts for mongodb (Mongoose, no shared base class)", async () => {
    const targetDir = await fixture();
    await applyDbDriver(targetDir, "demo-app", "mongodb");
    expect(await fs.pathExists(path.join(targetDir, "apps", "api", "src", "app", "Models", "Model.ts"))).toBe(false);
  });

  it.each(DB_DRIVERS)("merges driver dependencies into apps/api/package.json for %s", async (driver) => {
    const targetDir = await fixture();
    const pkgPath = path.join(targetDir, "apps", "api", "package.json");
    const before = await fs.readJSON(pkgPath);

    await applyDbDriver(targetDir, "demo-app", driver);

    const after = await fs.readJSON(pkgPath);
    // Merging must be additive - every pre-existing dependency survives.
    for (const dep of Object.keys(before.dependencies)) {
      expect(after.dependencies).toHaveProperty(dep);
    }
  });

  it("appends driver env vars to apps/api/.env.example when the driver has any", async () => {
    const targetDir = await fixture();
    const envPath = path.join(targetDir, "apps", "api", "env.example");
    const before = await fs.readFile(envPath, "utf8");

    await applyDbDriver(targetDir, "demo-app", "postgres");

    const after = await fs.readFile(envPath, "utf8");
    expect(after.length).toBeGreaterThan(before.length);
    expect(after).not.toContain("__APP_NAME__");
  });
});
