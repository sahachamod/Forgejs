import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import chalk from "chalk";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig, webSrcDir } from "../utils/project.js";
import { DB_DRIVER_LABELS, type DbDriver } from "../utils/database.js";

export function registerInfoCommand(program: Command) {
  program
    .command("info")
    .description("Show this project's ForgeJS configuration (database driver, installed UI components, versions)")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const driver = config.database.driver as DbDriver;

      const uiDir = path.join(webSrcDir(root), "components", "ui");
      const installed = (await fs.pathExists(uiDir))
        ? (await fs.readdir(uiDir)).filter((f) => f.endsWith(".tsx")).sort()
        : [];

      log.title(`ForgeJS project: ${config.name}`);
      console.log(`${chalk.bold("Root:")}      ${root}`);
      console.log(`${chalk.bold("Database:")}  ${DB_DRIVER_LABELS[driver] ?? driver}`);
      console.log(`${chalk.bold("Node:")}      ${process.version}`);
      console.log(chalk.bold(`UI components installed (${installed.length}):`));
      if (installed.length === 0) {
        console.log("  (none yet - run `forgejs ui:list` then `forgejs ui:add <name>`)");
      } else {
        for (const file of installed) {
          console.log(`  - ${file.replace(/\.tsx$/, "")}`);
        }
      }
      console.log("");
    });
}
