#!/usr/bin/env node
import { Command } from "commander";
import chalk from "chalk";
import { registerNewCommand } from "./commands/new.js";
import { registerMakeCommands } from "./commands/make.js";
import { registerUiCommands } from "./commands/ui.js";
import { registerDbCommands } from "./commands/db.js";
import { registerDevCommand } from "./commands/dev.js";
import { registerInfoCommand } from "./commands/info.js";
import { registerAuthCommand } from "./commands/auth.js";

const program = new Command();

program
  .name("forgejs")
  .description(chalk.bold("ForgeJS") + " - organized full-stack structure, Fastify API, React + Tailwind UI, SQL or NoSQL")
  .version("0.1.0");

registerNewCommand(program);
registerDevCommand(program);
registerMakeCommands(program);
registerAuthCommand(program);
registerDbCommands(program);
registerUiCommands(program);
registerInfoCommand(program);

program.parseAsync(process.argv).catch((err) => {
  console.error(chalk.red("✗"), err instanceof Error ? err.message : err);
  process.exit(1);
});
