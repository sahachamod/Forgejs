import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiDir, findProjectRoot, readProjectConfig } from "../utils/project.js";
import { isSqlDriver } from "../utils/database.js";
import { run } from "../utils/exec.js";
import { loadEnvFile } from "../utils/env.js";
import { scriptsDir } from "../utils/paths.js";
import { assertSafeName } from "../utils/strings.js";

const seedRunnerScript = path.join(scriptsDir, "run-seeders.mjs");

export function registerDbCommands(program: Command) {
  program
    .command("db:migrate")
    .description("Run pending Knex migrations (SQL drivers: postgres, mysql, sqlite)")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const cwd = apiDir(root);
      if (!isSqlDriver(config.database.driver as never)) {
        log.warn(`This project's database driver is "${config.database.driver}" - db:migrate only applies to SQL drivers.`);
        return;
      }
      const env = await loadEnvFile(cwd);
      await run("npx", ["knex", "migrate:latest", "--knexfile", "knexfile.cjs"], cwd, env);
    });

  program
    .command("db:rollback")
    .description("Roll back the last batch of Knex migrations (SQL drivers only)")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const cwd = apiDir(root);
      if (!isSqlDriver(config.database.driver as never)) {
        log.warn(`This project's database driver is "${config.database.driver}" - db:rollback only applies to SQL drivers.`);
        return;
      }
      const env = await loadEnvFile(cwd);
      await run("npx", ["knex", "migrate:rollback", "--knexfile", "knexfile.cjs"], cwd, env);
    });

  program
    .command("db:seed [name]")
    .description("Run seeders from apps/api/src/database/seeders (all, or one matching [name])")
    .action(async (name?: string) => {
      if (name) {
        try { assertSafeName(name, "seeder name"); } catch (err) {
          log.error((err as Error).message);
          process.exitCode = 1;
          return;
        }
      }
      const root = findProjectRoot(process.cwd());
      const cwd = apiDir(root);
      const seedersDir = path.join(cwd, "src", "database", "seeders");
      const env = await loadEnvFile(cwd);
      await run("npx", ["tsx", seedRunnerScript, seedersDir, name ?? "__all__"], cwd, env);
    });
}
