import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, readProjectConfig } from "../utils/project.js";
import type { DbDriver } from "../utils/database.js";
import {
  controllerTemplate,
  middlewareTemplate,
  migrationTemplate,
  modelTemplate,
  routeTemplate,
  seederTemplate,
  serviceTemplate,
} from "../generators/templates.js";

async function writeGeneratedFile(fullPath: string, content: string) {
  if (await fs.pathExists(fullPath)) {
    log.error(`${path.relative(process.cwd(), fullPath)} already exists. Aborting.`);
    process.exitCode = 1;
    return false;
  }
  await fs.ensureDir(path.dirname(fullPath));
  await fs.writeFile(fullPath, content, "utf8");
  log.success(`Created ${path.relative(process.cwd(), fullPath)}`);
  return true;
}

export function registerMakeCommands(program: Command) {
  program
    .command("make:controller <name>")
    .description("Create a new controller in apps/api/src/app/controllers")
    .action(async (name: string) => {
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = controllerTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "app", "controllers", fileName), content);
    });

  program
    .command("make:middleware <name>")
    .description("Create a new middleware in apps/api/src/app/middleware")
    .action(async (name: string) => {
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = middlewareTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "app", "middleware", fileName), content);
    });

  program
    .command("make:model <name>")
    .description("Create a new model in apps/api/src/app/models (SQL via Knex, or MongoDB via Mongoose)")
    .action(async (name: string) => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const driver = config.database.driver as DbDriver;
      const { fileName, content } = modelTemplate(name, driver);
      await writeGeneratedFile(path.join(apiSrcDir(root), "app", "models", fileName), content);
    });

  program
    .command("make:migration <name>")
    .description("Create a Knex migration in apps/api/src/database/migrations (SQL drivers only)")
    .action(async (name: string) => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      if (config.database.driver === "mongodb") {
        log.warn("This project uses MongoDB - migrations are a SQL concept and won't be run by `forgejs db:migrate`.");
      }
      const { fileName, content } = migrationTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "database", "migrations", fileName), content);
    });

  program
    .command("make:seeder <name>")
    .description("Create a seeder in apps/api/src/database/seeders")
    .action(async (name: string) => {
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = seederTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "database", "seeders", fileName), content);
    });

  program
    .command("make:service <name>")
    .description("Create a new service in apps/api/src/app/services")
    .action(async (name: string) => {
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = serviceTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "app", "services", fileName), content);
    });

  program
    .command("make:route <name>")
    .description("Create a resourceful route file and wire it into apps/api/src/routes/index.ts")
    .option("-c, --controller <controller>", "Controller to bind the route to (defaults to <name>)")
    .action(async (name: string, opts: { controller?: string }) => {
      const root = findProjectRoot(process.cwd());
      const { fileName, content, importSnippet, registerSnippet } = routeTemplate(name, opts.controller);
      const routesDir = path.join(apiSrcDir(root), "routes");
      const created = await writeGeneratedFile(path.join(routesDir, fileName), content);
      if (!created) return;

      const indexPath = path.join(routesDir, "index.ts");
      let indexContent = await fs.readFile(indexPath, "utf8");
      if (!indexContent.includes(importSnippet)) {
        const importMarker = "// forgejs:imports";
        const registerMarker = "  // forgejs:register";
        indexContent = indexContent
          .replace(importMarker, `${importSnippet}\n${importMarker}`)
          .replace(registerMarker, `${registerSnippet}\n${registerMarker}`);
        await fs.writeFile(indexPath, indexContent, "utf8");
        log.success(`Registered routes in apps/api/src/routes/index.ts`);
      }
    });
}
