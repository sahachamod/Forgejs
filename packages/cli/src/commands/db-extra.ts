import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig, apiDir } from "../utils/project.js";
import { run } from "../utils/exec.js";

export function registerDbExtraCommands(program: Command) {
  program
    .command("db:fresh")
    .description("Drop all tables, re-run migrations, and re-seed (destructive!)")
    .option("--seed", "Run seeders after migration", true)
    .action(async (opts: { seed?: boolean }) => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const apiRoot = apiDir(root);

      if (config.database.driver === "none") {
        log.error("No database configured.");
        process.exitCode = 1;
        return;
      }

      log.warn("This will DROP ALL TABLES and recreate them. Data will be lost.");
      log.info("Running: db:rollback --all + db:migrate + db:seed");

      try {
        log.info("Rolling back all migrations...");
        await run("npx", ["knex", "migrate:rollback", "--all", "--knexfile", "knexfile.cjs"], apiRoot);
        log.success("All migrations rolled back.");

        log.info("Running migrations...");
        await run("npx", ["knex", "migrate:latest", "--knexfile", "knexfile.cjs"], apiRoot);
        log.success("Migrations complete.");

        if (opts.seed !== false) {
          log.info("Running seeders...");
          try {
            await run("npx", ["knex", "seed:run", "--knexfile", "knexfile.cjs"], apiRoot);
            log.success("Seeders complete.");
          } catch {
            log.warn("No seeders found or seeding failed.");
          }
        }

        log.title("Database refreshed!");
      } catch (err) {
        log.error(`db:fresh failed: ${(err as Error).message}`);
        process.exitCode = 1;
      }
    });

  program
    .command("db:studio")
    .description("Open a browser-based database viewer")
    .option("-p, --port <port>", "Port for the studio UI", "4983")
    .action(async (opts: { port: string }) => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const apiRoot = apiDir(root);
      const driver = config.database.driver;

      if (driver === "none") {
        log.error("No database configured.");
        process.exitCode = 1;
        return;
      }

      log.info(`Starting database studio on port ${opts.port}...`);

      if (driver === "sqlite") {
        log.info("Using sqlite-web for SQLite...");
        try {
          const dbPath = path.join(apiRoot, "database.sqlite");
          await run("npx", ["-y", "sqlite-web", dbPath, "--port", opts.port], apiRoot, { stdio: "inherit" });
        } catch {
          log.warn("sqlite-web failed. Install it: pip install sqlite-web");
          log.info("Alternative: npx drizzle-studio (if using Drizzle)");
        }
      } else if (driver === "postgres" || driver === "mysql") {
        log.info("Launching Adminer (web-based DB viewer)...");
        log.info("Starting Adminer via Docker...");
        try {
          await run("docker", [
            "run", "--rm", "-d",
            "--name", "forgejs-studio",
            "-p", `${opts.port}:8080`,
            "--network", "host",
            "adminer:latest"
          ], root);
          log.success(`Database studio running at http://localhost:${opts.port}`);
          console.log("  Stop it: docker stop forgejs-studio");
        } catch {
          log.warn("Docker not available. Try these alternatives:");
          console.log("  - npx prisma studio (if using Prisma)");
          console.log("  - pgAdmin (PostgreSQL): https://www.pgadmin.org");
          console.log("  - phpMyAdmin (MySQL): docker run -p 8080:80 phpmyadmin");
        }
      } else if (driver === "mongodb") {
        log.info("For MongoDB, use MongoDB Compass:");
        console.log("  Download: https://www.mongodb.com/products/compass");
        console.log(`  Connection: ${process.env.DATABASE_URL ?? "mongodb://localhost:27017"}`);
      }
    });
}
