import fs from "fs-extra";
import path from "node:path";
import prompts from "prompts";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { projectTemplateDir, cwdPath } from "../utils/paths.js";
import { assertSafeName, toKebabCase } from "../utils/strings.js";
import { run } from "../utils/exec.js";
import { applyDbDriver, DB_DRIVERS, DB_DRIVER_LABELS, type DbDriver } from "../utils/database.js";
import { applyAuthStrategy, AUTH_STRATEGIES, AUTH_STRATEGY_LABELS, type AuthStrategy } from "../utils/auth.js";

const PLACEHOLDER = "__APP_NAME__";

async function replacePlaceholdersInFile(filePath: string, appName: string) {
  const ext = path.extname(filePath);
  const textExts = new Set([".json", ".ts", ".tsx", ".js", ".jsx", ".html", ".md", ".css", ".env", ".yml", ".yaml"]);
  // "env.example" is still its dotfile-safe on-disk name at this point in the
  // flow - it isn't renamed to ".env.example" until after this walk runs.
  const basename = path.basename(filePath);
  if (!textExts.has(ext) && basename !== ".env.example" && basename !== "env.example") return;
  const content = await fs.readFile(filePath, "utf8");
  if (content.includes(PLACEHOLDER)) {
    await fs.writeFile(filePath, content.split(PLACEHOLDER).join(appName), "utf8");
  }
}

export async function walkAndReplace(dir: string, appName: string) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkAndReplace(full, appName);
    } else {
      await replacePlaceholdersInFile(full, appName);
    }
  }
}

const WEB_CI_JOB = `  web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm install
      - run: npm run build --workspace=apps/web

`;

/** Strips apps/web and everything that only makes sense alongside it, for `--api-only`. */
export async function stripWebApp(targetDir: string): Promise<void> {
  await fs.remove(path.join(targetDir, "apps", "web"));

  const pkgPath = path.join(targetDir, "package.json");
  const pkg = await fs.readJSON(pkgPath);
  delete pkg.scripts?.["dev:web"];
  await fs.writeJSON(pkgPath, pkg, { spaces: 2 });

  const ciPath = path.join(targetDir, ".github", "workflows", "ci.yml");
  if (await fs.pathExists(ciPath)) {
    const ci = await fs.readFile(ciPath, "utf8");
    if (ci.includes(WEB_CI_JOB)) {
      await fs.writeFile(ciPath, ci.replace(WEB_CI_JOB, ""), "utf8");
    }
  }
}

export function registerNewCommand(program: Command) {
  program
    .command("new <appName>")
    .description("Scaffold a new ForgeJS app (Fastify API + React/Tailwind web, organized full-stack folders)")
    .option("--no-install", "Skip installing dependencies")
    .option("--db <driver>", `Database driver: ${DB_DRIVERS.join(", ")}`)
    .option("--auth <strategy>", `Auth strategy: ${AUTH_STRATEGIES.join(", ")}`)
    .option("--api-only", "Scaffold only the backend API - no apps/web, no frontend build/CI job")
    .action(async (appName: string, opts: { install: boolean; db?: string; auth?: string; apiOnly?: boolean }) => {
      try {
        assertSafeName(appName, "project name");
      } catch (error) {
        log.error((error as Error).message);
        process.exitCode = 1;
        return;
      }

      const kebabName = toKebabCase(appName);
      const targetDir = cwdPath(kebabName);

      if (await fs.pathExists(targetDir)) {
        log.error(`Directory ${kebabName} already exists.`);
        process.exitCode = 1;
        return;
      }

      let driver: DbDriver;
      if (opts.db) {
        if (!DB_DRIVERS.includes(opts.db as DbDriver)) {
          log.error(`Unknown --db "${opts.db}". Choose one of: ${DB_DRIVERS.join(", ")}`);
          process.exitCode = 1;
          return;
        }
        driver = opts.db as DbDriver;
      } else if (process.stdin.isTTY) {
        const answer = await prompts({
          type: "select",
          name: "driver",
          message: "Which database should this app use?",
          choices: DB_DRIVERS.map((d) => ({ title: DB_DRIVER_LABELS[d], value: d })),
          initial: 0,
        });
        if (!answer.driver) {
          log.warn("No database selected, defaulting to --db none.");
        }
        driver = (answer.driver as DbDriver) ?? "none";
      } else {
        driver = "none";
      }

      let authStrategy: AuthStrategy;
      if (opts.auth) {
        if (!AUTH_STRATEGIES.includes(opts.auth as AuthStrategy)) {
          log.error(`Unknown --auth "${opts.auth}". Choose one of: ${AUTH_STRATEGIES.join(", ")}`);
          process.exitCode = 1;
          return;
        }
        authStrategy = opts.auth as AuthStrategy;
      } else if (process.stdin.isTTY) {
        const answer = await prompts({
          type: "select",
          name: "strategy",
          message: "Which auth strategy should this app use?",
          choices: AUTH_STRATEGIES.map((s) => ({ title: AUTH_STRATEGY_LABELS[s], value: s })),
          initial: 0,
        });
        authStrategy = (answer.strategy as AuthStrategy) ?? "none";
      } else {
        authStrategy = "none";
      }

      log.title(`Forging ${kebabName}`);
      log.info(`Copying project template...`);
      await fs.copy(projectTemplateDir, targetDir);
      await walkAndReplace(targetDir, kebabName);

      log.info(`Wiring up database driver: ${DB_DRIVER_LABELS[driver]}`);
      await applyDbDriver(targetDir, kebabName, driver);

      if (authStrategy !== "none") {
        log.info(`Wiring up auth: ${AUTH_STRATEGY_LABELS[authStrategy]}`);
        await applyAuthStrategy(targetDir, kebabName, authStrategy, driver);
      }

      await fs.writeJSON(
        path.join(targetDir, "forgejs.config.json"),
        {
          name: kebabName,
          database: { driver },
          auth: { strategy: authStrategy },
        },
        { spaces: 2 }
      );

      // Template files use dotfile-safe names on disk; rename them to real dotfiles.
      const renameMap: [string, string][] = [
        ["gitignore", ".gitignore"],
        ["env.example", ".env.example"],
        ["dockerignore", ".dockerignore"],
        ["github", ".github"],
        ["husky", ".husky"],
      ];
      for (const [from, to] of renameMap) {
        for (const dir of [targetDir, path.join(targetDir, "apps", "api"), path.join(targetDir, "apps", "web")]) {
          const fromPath = path.join(dir, from);
          if (await fs.pathExists(fromPath)) {
            await fs.move(fromPath, path.join(dir, to), { overwrite: true });
          }
        }
      }

      const preCommitHook = path.join(targetDir, ".husky", "pre-commit");
      if (await fs.pathExists(preCommitHook)) {
        await fs.chmod(preCommitHook, 0o755);
      }

      if (opts.apiOnly) {
        log.info("Stripping apps/web (--api-only)...");
        await stripWebApp(targetDir);
      }

      log.success(`Project files created in ./${kebabName}`);

      try {
        await run("git", ["init", "-b", "main"], targetDir);
        log.success("Initialized a git repository (so npm install can wire up the Husky pre-commit hook).");
      } catch {
        log.warn("Could not run `git init` - Husky's pre-commit hook won't be wired up until you init git yourself and run npm install again.");
      }

      if (opts.install) {
        log.info(
          opts.apiOnly
            ? "Installing dependencies with npm..."
            : "Installing dependencies with npm (single install at the project root - apps/api and apps/web are npm workspaces)..."
        );
        try {
          await run("npm", ["install"], targetDir);
          log.success("Dependencies installed.");
          // Every dependency here is a caret range resolved fresh against the live
          // registry - this is the one chance to catch something already known-bad
          // before it's buried in node_modules. `npm audit` exits non-zero when it
          // finds anything, which is expected and not itself a failure of `new`.
          try {
            await run("npm", ["audit", "--omit=dev", "--audit-level=high"], targetDir);
          } catch {
            log.warn("npm audit found issues above - review them (npm audit) before deploying.");
          }
        } catch (err) {
          log.warn(`Dependency install failed: ${(err as Error).message}`);
          log.warn("You can install manually later with npm install at the project root.");
        }
      } else {
        log.dim("Skipped install (--no-install). Run npm install at the project root when ready.");
      }

      log.title("Done! Next steps:");
      console.log(`  cd ${kebabName}`);
      if (opts.apiOnly) {
        console.log(`  forgejs dev                       # run the API at http://localhost:4000`);
      } else {
        console.log(`  forgejs ui:add navbar sidebar     # pull in prebuilt Tailwind components`);
        console.log(`  forgejs dev                       # run the API (http://localhost:4000) + web (http://localhost:5173) together`);
      }
      if (authStrategy !== "none") {
        console.log(`\n  Auth endpoints under /api/auth: csrf, register, login, ${authStrategy === "jwt" ? "refresh, " : ""}logout, me`);
      }
    });
}
