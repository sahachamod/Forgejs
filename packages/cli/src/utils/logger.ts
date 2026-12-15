import chalk from "chalk";

export const log = {
  info: (msg: string) => console.log(chalk.cyan("info"), msg),
  success: (msg: string) => console.log(chalk.green("✓"), msg),
  warn: (msg: string) => console.log(chalk.yellow("warn"), msg),
  error: (msg: string) => console.error(chalk.red("✗"), msg),
  title: (msg: string) => console.log(chalk.bold.magenta(`\n${msg}\n`)),
  dim: (msg: string) => console.log(chalk.dim(msg)),
};
