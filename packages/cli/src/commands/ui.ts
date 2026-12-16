import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import chalk from "chalk";
import { log } from "../utils/logger.js";
import { componentsTemplateDir, componentsRegistryFile } from "../utils/paths.js";
import { findProjectRoot, webSrcDir } from "../utils/project.js";

type RegistryEntry = {
  title: string;
  description: string;
  file: string;
  category: string;
  dependsOn?: string[];
};

async function loadRegistry(): Promise<Record<string, RegistryEntry>> {
  return fs.readJSON(componentsRegistryFile);
}

async function ensureSharedUtil(webDir: string) {
  const cnDest = path.join(webDir, "src", "lib", "cn.ts");
  if (await fs.pathExists(cnDest)) return;
  const cnSrc = path.join(componentsTemplateDir, "_shared", "cn.ts");
  await fs.ensureDir(path.dirname(cnDest));
  await fs.copy(cnSrc, cnDest);
  log.success(`Created apps/web/src/lib/cn.ts (shared classnames helper)`);
}

export function registerUiCommands(program: Command) {
  program
    .command("ui:list")
    .description("List all available prebuilt Tailwind components")
    .action(async () => {
      const registry = await loadRegistry();
      log.title(`ForgeJS UI components (${Object.keys(registry).length})`);
      const byCategory: Record<string, [string, RegistryEntry][]> = {};
      for (const [key, entry] of Object.entries(registry)) {
        (byCategory[entry.category] ??= []).push([key, entry]);
      }
      for (const [category, entries] of Object.entries(byCategory)) {
        console.log(chalk.bold.underline(category));
        for (const [key, entry] of entries) {
          console.log(`  ${chalk.cyan(key.padEnd(14))} ${entry.description}`);
        }
        console.log("");
      }
      console.log(`Install with: ${chalk.green("forgejs ui:add <name> [<name>...]")}`);
    });

  program
    .command("ui:add <names...>")
    .description("Install one or more prebuilt components into apps/web/src/components/ui")
    .action(async (names: string[]) => {
      const root = findProjectRoot(process.cwd());
      const webDir = path.join(root, "apps", "web");
      const registry = await loadRegistry();

      let installedAny = false;
      for (const rawName of names) {
        const key = rawName.toLowerCase();
        const entry = registry[key];
        if (!entry) {
          log.error(`Unknown component "${rawName}". Run "forgejs ui:list" to see available components.`);
          continue;
        }

        await ensureSharedUtil(webDir);

        const srcFile = path.join(componentsTemplateDir, key, entry.file);
        const isPage = entry.category === "pages";
        const destDir = isPage
          ? path.join(webSrcDir(root), "pages")
          : path.join(webSrcDir(root), "components", "ui");
        const relDir = isPage ? "apps/web/src/pages" : "apps/web/src/components/ui";
        const destFile = path.join(destDir, entry.file);

        if (await fs.pathExists(destFile)) {
          log.warn(`${entry.file} already exists in ${relDir}, skipping ${key}.`);
          continue;
        }

        await fs.ensureDir(destDir);
        await fs.copy(srcFile, destFile);
        installedAny = true;
        log.success(`Installed ${chalk.bold(entry.title)} -> ${relDir}/${entry.file}`);

        if (entry.dependsOn?.length) {
          for (const dep of entry.dependsOn) {
            const depEntry = registry[dep];
            if (!depEntry) continue;
            const depDest = path.join(destDir, depEntry.file);
            if (!(await fs.pathExists(depDest))) {
              await fs.copy(path.join(componentsTemplateDir, dep, depEntry.file), depDest);
              log.success(`Installed dependency ${chalk.bold(depEntry.title)} -> apps/web/src/components/ui/${depEntry.file}`);
            }
          }
        }
      }

      if (installedAny) {
        console.log(`\nImport with: ${chalk.green(`import { ... } from "@/components/ui/<Component>"`)} or ${chalk.green(`"@/pages/<Page>"`)}`);
      }
    });

  program
    .command("ui:remove <names...>")
    .description("Remove previously installed components from apps/web/src/components/ui")
    .action(async (names: string[]) => {
      const root = findProjectRoot(process.cwd());
      const registry = await loadRegistry();

      for (const rawName of names) {
        const key = rawName.toLowerCase();
        const entry = registry[key];
        if (!entry) {
          log.error(`Unknown component "${rawName}". Run "forgejs ui:list" to see available components.`);
          continue;
        }
        const isPage = entry.category === "pages";
        const destDir = isPage
          ? path.join(webSrcDir(root), "pages")
          : path.join(webSrcDir(root), "components", "ui");
        const relDir = isPage ? "apps/web/src/pages" : "apps/web/src/components/ui";
        const filePath = path.join(destDir, entry.file);
        if (!(await fs.pathExists(filePath))) {
          log.warn(`${entry.title} isn't installed, nothing to remove.`);
          continue;
        }
        await fs.remove(filePath);
        log.success(`Removed ${entry.title} (${relDir}/${entry.file})`);
      }
    });
}
