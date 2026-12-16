#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { Command } from "commander";
import chalk from "chalk";
import { packageRoot } from "./utils/paths.js";
import { registerNewCommand } from "./commands/new.js";
import { registerMakeCommands } from "./commands/make.js";
import { registerUiCommands } from "./commands/ui.js";
import { registerDbCommands } from "./commands/db.js";
import { registerDevCommand } from "./commands/dev.js";
import { registerInfoCommand } from "./commands/info.js";
import { registerAuthCommand } from "./commands/auth.js";
import { registerAuditCommand } from "./commands/audit.js";
import { registerGithubCommands } from "./commands/github.js";
import { registerMuiCommand } from "./commands/mui.js";
import { registerThreeUiCommand } from "./commands/threeui.js";

const { version } = JSON.parse(fs.readFileSync(path.join(packageRoot, "package.json"), "utf8")) as { version: string };

const program = new Command();

program
  .name("forgejs")
  .description(chalk.bold("ForgeJS") + " - organized full-stack structure, Fastify API, React + Tailwind UI, SQL or NoSQL")
  .version(version);

registerNewCommand(program);
registerDevCommand(program);
registerMakeCommands(program);
registerAuthCommand(program);
registerDbCommands(program);
registerUiCommands(program);
registerInfoCommand(program);
registerAuditCommand(program);
registerGithubCommands(program);
registerMuiCommand(program);
registerThreeUiCommand(program);

program.parseAsync(process.argv).catch((err) => {
  console.error(chalk.red("✗"), err instanceof Error ? err.message : err);
  process.exit(1);
});
