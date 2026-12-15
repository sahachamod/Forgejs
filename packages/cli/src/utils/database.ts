import fs from "fs-extra";
import path from "node:path";
import { dbDriversDir } from "./paths.js";

export const DB_DRIVERS = ["postgres", "mysql", "sqlite", "mongodb", "none"] as const;
export type DbDriver = (typeof DB_DRIVERS)[number];

export const DB_DRIVER_LABELS: Record<DbDriver, string> = {
  postgres: "PostgreSQL (SQL, via Knex)",
  mysql: "MySQL (SQL, via Knex)",
  sqlite: "SQLite (SQL, via Knex)",
  mongodb: "MongoDB (NoSQL, via Mongoose)",
  none: "None - wire up my own later",
};

export function isSqlDriver(driver: DbDriver): boolean {
  return driver === "postgres" || driver === "mysql" || driver === "sqlite";
}

/**
 * Applies the chosen database driver to a freshly-copied project:
 * - swaps in apps/api/src/config/database.ts
 * - copies apps/api/knexfile.cjs for SQL drivers
 * - merges driver dependencies into apps/api/package.json
 * - appends driver env vars to apps/api/.env.example
 */
export async function applyDbDriver(targetDir: string, appName: string, driver: DbDriver): Promise<void> {
  const driverDir = path.join(dbDriversDir, driver);
  const apiDir = path.join(targetDir, "apps", "api");

  const databaseTsSrc = path.join(driverDir, "database.ts");
  const databaseTsDest = path.join(apiDir, "src", "config", "database.ts");
  let databaseTsContent = await fs.readFile(databaseTsSrc, "utf8");
  databaseTsContent = databaseTsContent.split("__APP_NAME__").join(appName);
  await fs.writeFile(databaseTsDest, databaseTsContent, "utf8");

  const knexfileSrc = path.join(driverDir, "knexfile.cjs");
  if (await fs.pathExists(knexfileSrc)) {
    let knexfileContent = await fs.readFile(knexfileSrc, "utf8");
    knexfileContent = knexfileContent.split("__APP_NAME__").join(appName);
    await fs.writeFile(path.join(apiDir, "knexfile.cjs"), knexfileContent, "utf8");
  }

  const depsSrc = path.join(driverDir, "deps.json");
  const deps = (await fs.readJSON(depsSrc)) as Record<string, string>;
  if (Object.keys(deps).length > 0) {
    const pkgPath = path.join(apiDir, "package.json");
    const pkg = await fs.readJSON(pkgPath);
    pkg.dependencies = { ...pkg.dependencies, ...deps };
    await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
  }

  const envSrc = path.join(driverDir, "env.txt");
  if (await fs.pathExists(envSrc)) {
    let envSnippet = await fs.readFile(envSrc, "utf8");
    envSnippet = envSnippet.split("__APP_NAME__").join(appName);
    if (envSnippet.trim().length > 0) {
      const envExamplePath = path.join(apiDir, "env.example");
      await fs.appendFile(envExamplePath, envSnippet);
    }
  }

  // The base Model class (relation helpers) is Knex-specific - only SQL
  // drivers get a config/database.ts that exports a `db` Knex instance.
  if (isSqlDriver(driver)) {
    const modelSrc = path.join(dbDriversDir, "_shared", "Model.ts");
    await fs.copy(modelSrc, path.join(apiDir, "src", "app", "Models", "Model.ts"));
  }
}
