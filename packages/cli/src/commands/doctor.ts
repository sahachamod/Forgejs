import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig, apiDir } from "../utils/project.js";
import { runCapture } from "../utils/exec.js";

interface Check {
  name: string;
  run: (root: string) => Promise<{ ok: boolean; detail: string }>;
}

const checks: Check[] = [
  {
    name: "Node.js version",
    run: async () => {
      try {
        const { stdout } = await runCapture("node", ["--version"]);
        const v = stdout.trim();
        const major = Number(v.replace("v", "").split(".")[0]);
        return major >= 18
          ? { ok: true, detail: v }
          : { ok: false, detail: `${v} — Node 18+ required` };
      } catch {
        return { ok: false, detail: "Node.js not found" };
      }
    },
  },
  {
    name: "npm version",
    run: async () => {
      try {
        const { stdout } = await runCapture("npm", ["--version"]);
        return { ok: true, detail: `v${stdout.trim()}` };
      } catch {
        return { ok: false, detail: "npm not found" };
      }
    },
  },
  {
    name: "Git installed",
    run: async () => {
      try {
        const { stdout } = await runCapture("git", ["--version"]);
        return { ok: true, detail: stdout.trim() };
      } catch {
        return { ok: false, detail: "git not found" };
      }
    },
  },
  {
    name: "forge.json config",
    run: async (root) => {
      const configPath = path.join(root, "forge.json");
      if (await fs.pathExists(configPath)) {
        return { ok: true, detail: "Found" };
      }
      return { ok: false, detail: "Missing forge.json — not a ForgeJS project?" };
    },
  },
  {
    name: "API package.json",
    run: async (root) => {
      const pkgPath = path.join(root, "apps", "api", "package.json");
      if (await fs.pathExists(pkgPath)) return { ok: true, detail: "Found" };
      return { ok: false, detail: "Missing apps/api/package.json" };
    },
  },
  {
    name: "Web package.json",
    run: async (root) => {
      const pkgPath = path.join(root, "apps", "web", "package.json");
      if (await fs.pathExists(pkgPath)) return { ok: true, detail: "Found" };
      return { ok: false, detail: "Missing apps/web/package.json" };
    },
  },
  {
    name: "Dependencies installed (API)",
    run: async (root) => {
      const nm = path.join(root, "apps", "api", "node_modules");
      if (await fs.pathExists(nm)) return { ok: true, detail: "node_modules present" };
      return { ok: false, detail: 'Run "npm install" in apps/api' };
    },
  },
  {
    name: "Dependencies installed (Web)",
    run: async (root) => {
      const nm = path.join(root, "apps", "web", "node_modules");
      if (await fs.pathExists(nm)) return { ok: true, detail: "node_modules present" };
      return { ok: false, detail: 'Run "npm install" in apps/web' };
    },
  },
  {
    name: ".env file (API)",
    run: async (root) => {
      const envPath = path.join(root, "apps", "api", ".env");
      if (await fs.pathExists(envPath)) return { ok: true, detail: "Found" };
      return { ok: false, detail: "Missing .env — copy from env.example" };
    },
  },
  {
    name: "TypeScript config",
    run: async (root) => {
      const tsApi = path.join(root, "apps", "api", "tsconfig.json");
      const tsWeb = path.join(root, "apps", "web", "tsconfig.json");
      const hasApi = await fs.pathExists(tsApi);
      const hasWeb = await fs.pathExists(tsWeb);
      if (hasApi && hasWeb) return { ok: true, detail: "Both tsconfigs found" };
      const missing = [];
      if (!hasApi) missing.push("API");
      if (!hasWeb) missing.push("Web");
      return { ok: false, detail: `Missing tsconfig: ${missing.join(", ")}` };
    },
  },
  {
    name: "Database config",
    run: async (root) => {
      try {
        const config = await readProjectConfig(root);
        return { ok: true, detail: `Driver: ${config.database.driver}` };
      } catch {
        return { ok: false, detail: "Could not read forge.json" };
      }
    },
  },
  {
    name: "Docker available",
    run: async () => {
      try {
        const { stdout } = await runCapture("docker", ["--version"]);
        return { ok: true, detail: stdout.trim() };
      } catch {
        return { ok: false, detail: "Docker not found (optional)" };
      }
    },
  },
];

export function registerDoctorCommand(program: Command) {
  program
    .command("doctor")
    .description("Diagnose project health: check Node, deps, config, .env, and more")
    .action(async () => {
      const root = findProjectRoot(process.cwd());

      log.title("ForgeJS Doctor");
      console.log(`  Project: ${root}\n`);

      let passed = 0;
      let failed = 0;
      let warnings = 0;

      for (const check of checks) {
        const result = await check.run(root);
        if (result.ok) {
          console.log(`  \x1b[32m✓\x1b[0m ${check.name} — ${result.detail}`);
          passed++;
        } else if (check.name.includes("Docker") || check.name.includes("optional")) {
          console.log(`  \x1b[33m!\x1b[0m ${check.name} — ${result.detail}`);
          warnings++;
        } else {
          console.log(`  \x1b[31m✗\x1b[0m ${check.name} — ${result.detail}`);
          failed++;
        }
      }

      console.log(`\n  Results: ${passed} passed, ${failed} failed, ${warnings} warnings\n`);

      if (failed > 0) {
        log.warn("Fix the issues above before running your project.");
        process.exitCode = 1;
      } else {
        log.success("Everything looks good!");
      }
    });
}
