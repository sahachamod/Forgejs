import fs from "fs-extra";
import path from "node:path";
import { spawn, type ChildProcess } from "node:child_process";
import prompts from "prompts";
import { Command } from "commander";
import chalk from "chalk";
import { log } from "../utils/logger.js";
import { apiDir, findProjectRoot } from "../utils/project.js";
import { run } from "../utils/exec.js";

type Platform = "api" | "web";

export function registerDevCommand(program: Command) {
  program
    .command("dev")
    .description("Start dev servers — choose which platforms to run (API, web)")
    .option("--api", "Run only the API server")
    .option("--web", "Run only the web app")
    .option("--all", "Run all available platforms without prompting")
    .action(async (opts: { api?: boolean; web?: boolean; all?: boolean }) => {
      const root = findProjectRoot(process.cwd());
      const webDir = path.join(root, "apps", "web");
      const apiDirPath = apiDir(root);
      const hasApi = await fs.pathExists(apiDirPath);
      const hasWeb = await fs.pathExists(webDir);

      if (!hasApi && !hasWeb) {
        log.error("No apps found (api/web).");
        process.exit(1);
      }

      if (!(await fs.pathExists(path.join(root, "node_modules")))) {
        log.info("Dependencies aren't installed yet - running npm install...");
        await run("npm", ["install"], root);
        log.success("Dependencies installed.");
      }

      // Determine which platforms to run
      let platforms: Platform[] = [];

      // Explicit flags
      if (opts.api || opts.web) {
        if (opts.api && hasApi) platforms.push("api");
        if (opts.web && hasWeb) platforms.push("web");
      } else if (opts.all) {
        if (hasApi) platforms.push("api");
        if (hasWeb) platforms.push("web");
      } else {
        // Count available platforms
        const available: { title: string; value: Platform; available: boolean }[] = [
          { title: "API", value: "api", available: hasApi },
          { title: "Web", value: "web", available: hasWeb },
        ].filter((p) => p.available);

        if (available.length <= 1) {
          // Only one platform — just run it
          platforms = available.map((p) => p.value);
        } else if (process.stdin.isTTY) {
          // Multiple platforms available — let user choose
          console.log("");
          console.log(chalk.bold.magenta("  ForgeJS Dev Server"));
          console.log(chalk.dim("  Choose which platforms to run:\n"));

          const choices = [];
          if (hasApi && hasWeb) {
            choices.push({ title: `${chalk.cyan("Full-Stack")}    ${chalk.dim("API + Web")}`, value: "fullstack" });
          }
          if (hasApi) {
            choices.push({ title: `${chalk.cyan("API only")}      ${chalk.dim("Fastify at http://localhost:4000")}`, value: "api" });
          }
          if (hasWeb) {
            choices.push({ title: `${chalk.cyan("Web only")}      ${chalk.dim("React at http://localhost:5173")}`, value: "web" });
          }

          const answer = await prompts({
            type: "select",
            name: "platform",
            message: "What do you want to run?",
            choices,
          });

          if (!answer.platform) return;

          switch (answer.platform) {
            case "fullstack":
              platforms.push("api", "web");
              break;
            default:
              platforms.push(answer.platform as Platform);
          }
        } else {
          // Non-TTY: run everything
          if (hasApi) platforms.push("api");
          if (hasWeb) platforms.push("web");
        }
      }

      if (platforms.length === 0) {
        log.warn("No platforms selected.");
        return;
      }

      const labels = platforms.map((p) => {
        switch (p) {
          case "api": return "API (http://localhost:4000)";
          case "web": return "Web (http://localhost:5173)";
        }
      });
      log.title(`Starting: ${labels.join(" + ")}`);

      const children: ChildProcess[] = [];
      let shuttingDown = false;

      function spawnApp(label: string, color: (s: string) => string, cwd: string, cmd?: string[]) {
        const args = cmd ?? ["run", "dev"];
        const child = spawn("npm", args, { cwd, shell: process.platform === "win32" });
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

      if (platforms.includes("api")) {
        spawnApp("api", chalk.cyan, apiDirPath);
      }
      if (platforms.includes("web")) {
        spawnApp("web", chalk.magenta, webDir);
      }
      if (platforms.length === 1) {
        const names: Record<Platform, string> = {
          api: "API-only",
          web: "Web-only",
        };
        log.dim(`Running ${names[platforms[0]]}. Use forgejs dev --all to run everything.`);
      }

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
