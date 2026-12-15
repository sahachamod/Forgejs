import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiDir, apiSrcDir, findProjectRoot, readProjectConfig } from "../utils/project.js";
import { assertSafeName, toPascalCase } from "../utils/strings.js";
import type { DbDriver } from "../utils/database.js";
import {
  controllerTemplate,
  eventTemplate,
  jobTemplate,
  listenerTemplate,
  middlewareTemplate,
  migrationTemplate,
  modelTemplate,
  policyTemplate,
  requestTemplate,
  routeTemplate,
  seederTemplate,
  serviceTemplate,
  testTemplate,
} from "../generators/templates.js";

async function patchRegistry(
  indexPath: string,
  importMarker: string,
  registerMarker: string,
  importSnippet: string,
  registerSnippet: string
) {
  let content = await fs.readFile(indexPath, "utf8");
  if (content.includes(importSnippet)) return;
  content = content.replace(importMarker, `${importSnippet}\n${importMarker}`).replace(registerMarker, `${registerSnippet}\n${registerMarker}`);
  await fs.writeFile(indexPath, content, "utf8");
}

/** Every make:* action calls this first - returns false (and logs why) if `name` isn't safe to interpolate into a file path or generated source. */
function requireSafeName(name: string, kind = "name"): boolean {
  try {
    assertSafeName(name, kind);
    return true;
  } catch (error) {
    log.error((error as Error).message);
    process.exitCode = 1;
    return false;
  }
}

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
    .description("Create a new controller in apps/api/src/app/Http/Controllers/Api/V1")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = controllerTemplate(name);
      await writeGeneratedFile(
        path.join(apiSrcDir(root), "app", "Http", "Controllers", "Api", "V1", fileName),
        content
      );
    });

  program
    .command("make:middleware <name>")
    .description("Create a new middleware in apps/api/src/app/Http/Middleware")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = middlewareTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "app", "Http", "Middleware", fileName), content);
    });

  program
    .command("make:model <name>")
    .description("Create a new model in apps/api/src/app/Models (SQL via Knex, or MongoDB via Mongoose)")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const driver = config.database.driver as DbDriver;
      const { fileName, content } = modelTemplate(name, driver);
      await writeGeneratedFile(path.join(apiSrcDir(root), "app", "Models", fileName), content);
    });

  program
    .command("make:request <name>")
    .description("Create a route validation schema in apps/api/src/app/Http/Requests")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = requestTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "app", "Http", "Requests", fileName), content);
    });

  program
    .command("make:job <name>")
    .description("Create a background job in apps/api/src/app/Jobs and register it with the queue")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content, importSnippet, registerSnippet } = jobTemplate(name);
      const jobsDir = path.join(apiSrcDir(root), "app", "Jobs");
      const created = await writeGeneratedFile(path.join(jobsDir, fileName), content);
      if (!created) return;
      await patchRegistry(
        path.join(jobsDir, "index.ts"),
        "// forgejs:job-imports",
        "  // forgejs:job-registry",
        importSnippet,
        registerSnippet
      );
      log.success("Registered job in apps/api/src/app/Jobs/index.ts");
    });

  program
    .command("make:event <name>")
    .description("Create an event in apps/api/src/app/Events")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = eventTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "app", "Events", fileName), content);
    });

  program
    .command("make:listener <name>")
    .description("Create a listener in apps/api/src/app/Listeners and wire it to an event")
    .requiredOption("-e, --on <event>", "Name of the Event class to listen for (must already exist)")
    .action(async (name: string, opts: { on: string }) => {
      if (!requireSafeName(name) || !requireSafeName(opts.on, "--on")) return;
      const root = findProjectRoot(process.cwd());
      const eventClassName = toPascalCase(opts.on);
      const { fileName, content, importSnippet, registerSnippet } = listenerTemplate(name, eventClassName);
      const listenersDir = path.join(apiSrcDir(root), "app", "Listeners");
      const created = await writeGeneratedFile(path.join(listenersDir, fileName), content);
      if (!created) return;
      await patchRegistry(
        path.join(listenersDir, "index.ts"),
        "// forgejs:listener-imports",
        "  // forgejs:listener-registry",
        importSnippet,
        registerSnippet
      );
      log.success("Wired listener in apps/api/src/app/Listeners/index.ts");
    });

  program
    .command("make:policy <name>")
    .description("Create a policy in apps/api/src/app/Policies")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = policyTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "app", "Policies", fileName), content);
    });

  program
    .command("make:test <name>")
    .description("Create a QA-friendly Feature test for a resource's CRUD routes in apps/api/tests/Feature (happy path, validation, 404s, auth)")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = testTemplate(name);
      const created = await writeGeneratedFile(path.join(apiDir(root), "tests", "Feature", fileName), content);
      if (created) {
        log.info("Checklist and TODOs are in the file - fill in real payloads/ids, delete what doesn't apply.");
      }
    });

  program
    .command("make:migration <name>")
    .description("Create a Knex migration in apps/api/src/database/migrations (SQL drivers only)")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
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
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = seederTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "database", "seeders", fileName), content);
    });

  program
    .command("make:service <name>")
    .description("Create a new service in apps/api/src/app/Services")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = serviceTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "app", "Services", fileName), content);
    });

  program
    .command("make:route <name>")
    .description("Create a resourceful route file and wire it into apps/api/src/routes/index.ts")
    .option("-c, --controller <controller>", "Controller to bind the route to (defaults to <name>)")
    .action(async (name: string, opts: { controller?: string }) => {
      if (!requireSafeName(name) || (opts.controller && !requireSafeName(opts.controller, "--controller"))) return;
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
