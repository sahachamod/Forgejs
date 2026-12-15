import path from "node:path";
import { spawn, type ChildProcess } from "node:child_process";
import { Command } from "commander";
import chalk from "chalk";
import { log } from "../utils/logger.js";
import { apiDir, findProjectRoot } from "../utils/project.js";

export function registerDevCommand(program: Command) {
  program
    .command("dev")
    .description("Run the Fastify API and the React/Tailwind web app together")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const webDir = path.join(root, "apps", "web");
      const apiDirPath = apiDir(root);

      log.title("Starting ForgeJS dev servers");

      const children: ChildProcess[] = [];
      let shuttingDown = false;

      function spawnApp(label: string, color: (s: string) => string, cwd: string) {
        const child = spawn("npm", ["run", "dev"], { cwd, shell: process.platform === "win32" });
        children.push(child);

        const prefix = color(`[${label}]`);
        const pipe = (chunk: Buffer, stream: NodeJS.WriteStream) => {
          const text = chunk.toString();
          for (const line of text.split("\n")) {
            if (line.length > 0) stream.write(`${prefix} ${line}\n`);
          }
        };
        child.stdout?.on("data", (c) => pipe(c, process.stdout));
        child.stderr?.on("data", (c) => pipe(c, process.stderr));
        child.on("exit", (code) => {
          if (!shuttingDown) {
            log.warn(`${label} exited with code ${code}`);
          }
        });
        return child;
      }

      spawnApp("api", chalk.cyan, apiDirPath);
      spawnApp("web", chalk.magenta, webDir);

      const shutdown = () => {
        if (shuttingDown) return;
        shuttingDown = true;
        log.info("Shutting down dev servers...");
        for (const child of children) child.kill();
        process.exit(0);
      };

      process.on("SIGINT", shutdown);
      process.on("SIGTERM", shutdown);
    });
}
