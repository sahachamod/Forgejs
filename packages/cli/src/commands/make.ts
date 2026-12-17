import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiDir, apiSrcDir, findProjectRoot, readProjectConfig } from "../utils/project.js";
import { assertSafeName, toPascalCase } from "../utils/strings.js";
import type { DbDriver } from "../utils/database.js";
import {
  channelTemplate,
  controllerTemplate,
  crudPageTemplate,
  eventTemplate,
  factoryTemplate,
  jobTemplate,
  listenerTemplate,
  mailTemplate,
  middlewareTemplate,
  migrationTemplate,
  modelTemplate,
  notificationTemplate,
  policyTemplate,
  requestTemplate,
  resourceTemplate,
  routeTemplate,
  scheduleTemplate,
  seederTemplate,
  serviceTemplate,
  testTemplate,
} from "../generators/templates.js";
import { webSrcDir } from "../utils/project.js";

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

  // ── Tier 1: make:resource ──────────────────────────────────────────
  program
    .command("make:resource <name>")
    .description("Generate a full resource: controller, model, migration, route, request validation, and test in one command")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const driver = config.database.driver as DbDriver;
      const res = resourceTemplate(name, driver);

      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const created = await writeGeneratedFile(path.join(srcDir, res.controller.relPath), res.controller.content);
      if (!created) return;
      await writeGeneratedFile(path.join(srcDir, res.model.relPath), res.model.content);
      if (res.migration) {
        await writeGeneratedFile(path.join(srcDir, res.migration.relPath), res.migration.content);
      }
      await writeGeneratedFile(path.join(srcDir, res.request.relPath), res.request.content);
      await writeGeneratedFile(path.join(apiRoot, res.test.relPath), res.test.content);

      const routeCreated = await writeGeneratedFile(path.join(srcDir, res.route.relPath), res.route.content);
      if (routeCreated) {
        const indexPath = path.join(srcDir, "routes", "index.ts");
        if (await fs.pathExists(indexPath)) {
          await patchRegistry(
            indexPath,
            "// forgejs:imports",
            "  // forgejs:register",
            res.route.importSnippet,
            res.route.registerSnippet
          );
          log.success("Registered routes in apps/api/src/routes/index.ts");
        }
      }

      log.title("Resource created:");
      console.log(`  Controller  ${res.controller.relPath}`);
      console.log(`  Model       ${res.model.relPath}`);
      if (res.migration) console.log(`  Migration   ${res.migration.relPath}`);
      console.log(`  Route       ${res.route.relPath}`);
      console.log(`  Request     ${res.request.relPath}`);
      console.log(`  Test        ${res.test.relPath}`);
    });

  // ── Tier 1: make:mail ──────────────────────────────────────────────
  program
    .command("make:mail <name>")
    .description("Create a transactional email template in apps/api/src/app/Mail")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = mailTemplate(name);
      const mailDir = path.join(apiSrcDir(root), "app", "Mail");
      const created = await writeGeneratedFile(path.join(mailDir, fileName), content);
      if (created) {
        const interfacePath = path.join(mailDir, "Mail.ts");
        if (!(await fs.pathExists(interfacePath))) {
          const interfaceContent = `export interface MailMessage {
  subject: string;
  html(): string;
  text(): string;
}

export interface MailDriver {
  send(to: string, message: MailMessage): Promise<void>;
}
`;
          await fs.ensureDir(mailDir);
          await fs.writeFile(interfacePath, interfaceContent, "utf8");
          log.success("Created apps/api/src/app/Mail/Mail.ts (interface)");
        }
      }
    });

  // ── Tier 1: make:notification ──────────────────────────────────────
  program
    .command("make:notification <name>")
    .description("Create a multi-channel notification in apps/api/src/app/Notifications")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = notificationTemplate(name);
      const notifDir = path.join(apiSrcDir(root), "app", "Notifications");
      const created = await writeGeneratedFile(path.join(notifDir, fileName), content);
      if (created) {
        const interfacePath = path.join(notifDir, "Notification.ts");
        if (!(await fs.pathExists(interfacePath))) {
          const interfaceContent = `export type NotificationChannel = "database" | "mail" | "push" | "sms";

export interface Notification<T = unknown> {
  channels: NotificationChannel[];
  data: T;
  toMail?(): { subject: string; html: string };
  toDatabase?(): Record<string, unknown>;
  toPush?(): { title: string; body: string };
}
`;
          await fs.ensureDir(notifDir);
          await fs.writeFile(interfacePath, interfaceContent, "utf8");
          log.success("Created apps/api/src/app/Notifications/Notification.ts (interface)");
        }
      }
    });

  // ── Tier 1: make:channel ───────────────────────────────────────────
  program
    .command("make:channel <name>")
    .description("Create a WebSocket channel in apps/api/src/app/Channels")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = channelTemplate(name);
      await writeGeneratedFile(path.join(apiSrcDir(root), "app", "Channels", fileName), content);
    });

  // ── Tier 1: make:schedule ──────────────────────────────────────────
  program
    .command("make:schedule <name>")
    .description("Create a cron-based scheduled task in apps/api/src/app/Schedules")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content, importSnippet, registerSnippet } = scheduleTemplate(name);
      const schedDir = path.join(apiSrcDir(root), "app", "Schedules");
      const created = await writeGeneratedFile(path.join(schedDir, fileName), content);
      if (created) {
        const schedulerPath = path.join(schedDir, "Scheduler.ts");
        if (!(await fs.pathExists(schedulerPath))) {
          const schedulerContent = `export interface ScheduledTask {
  name: string;
  cron: string;
  handle(): Promise<void>;
}

// forgejs:schedule-imports

export const tasks: ScheduledTask[] = [
  // forgejs:schedule-registry
];
`;
          await fs.ensureDir(schedDir);
          await fs.writeFile(schedulerPath, schedulerContent, "utf8");
          log.success("Created apps/api/src/app/Schedules/Scheduler.ts");
        }
        await patchRegistry(
          schedulerPath,
          "// forgejs:schedule-imports",
          "  // forgejs:schedule-registry",
          importSnippet,
          registerSnippet
        );
        log.success("Registered schedule in Scheduler.ts");
      }
    });

  // ── Tier 2: make:crud ──────────────────────────────────────────────
  program
    .command("make:crud <name>")
    .description("Generate a full CRUD: API resource (controller, model, migration, route, request, test) + admin UI page")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const driver = config.database.driver as DbDriver;

      const res = resourceTemplate(name, driver);
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      await writeGeneratedFile(path.join(srcDir, res.controller.relPath), res.controller.content);
      await writeGeneratedFile(path.join(srcDir, res.model.relPath), res.model.content);
      if (res.migration) {
        await writeGeneratedFile(path.join(srcDir, res.migration.relPath), res.migration.content);
      }
      await writeGeneratedFile(path.join(srcDir, res.request.relPath), res.request.content);
      await writeGeneratedFile(path.join(apiRoot, res.test.relPath), res.test.content);

      const routeCreated = await writeGeneratedFile(path.join(srcDir, res.route.relPath), res.route.content);
      if (routeCreated) {
        const indexPath = path.join(srcDir, "routes", "index.ts");
        if (await fs.pathExists(indexPath)) {
          await patchRegistry(
            indexPath,
            "// forgejs:imports",
            "  // forgejs:register",
            res.route.importSnippet,
            res.route.registerSnippet
          );
        }
      }

      const webDir = path.join(root, "apps", "web");
      if (await fs.pathExists(webDir)) {
        const { fileName, content } = crudPageTemplate(name);
        await writeGeneratedFile(path.join(webSrcDir(root), "pages", fileName), content);
        log.success(`Created admin CRUD page: apps/web/src/pages/${fileName}`);
      }

      log.title("Full CRUD created (API + UI):");
      console.log(`  Controller  ${res.controller.relPath}`);
      console.log(`  Model       ${res.model.relPath}`);
      if (res.migration) console.log(`  Migration   ${res.migration.relPath}`);
      console.log(`  Route       ${res.route.relPath}`);
      console.log(`  Request     ${res.request.relPath}`);
      console.log(`  Test        ${res.test.relPath}`);
      if (await fs.pathExists(path.join(root, "apps", "web"))) {
        console.log(`  CRUD Page   apps/web/src/pages/${toPascalCase(name)}CrudPage.tsx`);
      }
    });

  // ── make:factory ────────────────────────────────────────────────────
  program
    .command("make:factory <name>")
    .description("Create a model factory for generating test data (Faker-style)")
    .action(async (name: string) => {
      if (!requireSafeName(name)) return;
      const root = findProjectRoot(process.cwd());
      const { fileName, content } = factoryTemplate(name);
      const factoryDir = path.join(apiDir(root), "tests", "Factories");
      await fs.ensureDir(factoryDir);
      await writeGeneratedFile(path.join(factoryDir, fileName), content);
    });
}
