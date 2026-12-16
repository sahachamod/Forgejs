import fs from "fs-extra";
import path from "node:path";
import prompts from "prompts";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiDir, apiSrcDir, findProjectRoot, readProjectConfig, webSrcDir } from "../utils/project.js";
import { applyAuthStrategy, AUTH_STRATEGIES, AUTH_STRATEGY_LABELS, type AuthStrategy } from "../utils/auth.js";
import { authTemplatesDir, scriptsDir } from "../utils/paths.js";
import { run } from "../utils/exec.js";
import { loadEnvFile } from "../utils/env.js";
import { assertSafeName } from "../utils/strings.js";
import type { DbDriver } from "../utils/database.js";

const SAFE_EMAIL = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/;

const setUserRoleScript = path.join(scriptsDir, "set-user-role.mjs");

export function registerAuthCommand(program: Command) {
  program
    .command("make:auth [strategy]")
    .description(`Add auth to an existing project: ${AUTH_STRATEGIES.filter((s) => s !== "none").join(", ")}`)
    .action(async (strategyArg?: string) => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);

      const alreadyApplied = await fs.pathExists(path.join(apiDir(root), "src", "plugins", "auth.ts"));
      if (alreadyApplied) {
        log.error(
          `This project already has auth configured (strategy: ${config.auth?.strategy ?? "unknown"}). Remove apps/api/src/plugins/auth.ts first if you want to switch strategies.`
        );
        process.exitCode = 1;
        return;
      }

      let strategy: AuthStrategy;
      const usable: AuthStrategy[] = AUTH_STRATEGIES.filter((s) => s !== "none");

      if (strategyArg) {
        if (!usable.includes(strategyArg as AuthStrategy)) {
          log.error(`Unknown strategy "${strategyArg}". Choose one of: ${usable.join(", ")}`);
          process.exitCode = 1;
          return;
        }
        strategy = strategyArg as AuthStrategy;
      } else if (process.stdin.isTTY) {
        const answer = await prompts({
          type: "select",
          name: "strategy",
          message: "Which auth strategy do you want to add?",
          choices: usable.map((s) => ({ title: AUTH_STRATEGY_LABELS[s], value: s })),
          initial: 0,
        });
        if (!answer.strategy) {
          log.warn("No strategy selected, aborting.");
          return;
        }
        strategy = answer.strategy as AuthStrategy;
      } else {
        log.error(`Pass a strategy: forgejs make:auth <${usable.join("|")}>`);
        process.exitCode = 1;
        return;
      }

      log.info(`Wiring up auth: ${AUTH_STRATEGY_LABELS[strategy]}`);
      await applyAuthStrategy(root, config.name, strategy, config.database.driver as DbDriver);

      const configPath = path.join(root, "forgejs.config.json");
      await fs.writeJSON(configPath, { ...config, auth: { strategy } }, { spaces: 2 });

      log.success("Auth wired up.");
      console.log(`\n  Install the new dependencies: npm install`);
      console.log(`  Auth endpoints under /api/auth: csrf, register, login, ${strategy === "jwt" ? "refresh, " : ""}logout, me`);
    });

  program
    .command("make:auth-pages")
    .description("Add SignUp/SignIn pages to apps/web, wired to the project's configured auth strategy")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);

      if (!config.auth || config.auth.strategy === "none") {
        log.error("This project has no auth strategy configured. Run `forgejs make:auth <session|jwt>` first.");
        process.exitCode = 1;
        return;
      }

      const authClientPath = path.join(webSrcDir(root), "lib", "auth-client.ts");
      if (!(await fs.pathExists(authClientPath))) {
        log.error("apps/web/src/lib/auth-client.ts not found. Run `forgejs make:auth <session|jwt>` first.");
        process.exitCode = 1;
        return;
      }

      const pagesSrc = path.join(authTemplatesDir, "_shared", "pages");
      const pagesDest = path.join(webSrcDir(root), "pages");
      let anyCopied = false;
      for (const file of ["SignUp.tsx", "SignIn.tsx"]) {
        const destFile = path.join(pagesDest, file);
        if (await fs.pathExists(destFile)) {
          log.warn(`apps/web/src/pages/${file} already exists, skipping.`);
          continue;
        }
        await fs.copy(path.join(pagesSrc, file), destFile);
        anyCopied = true;
      }

      const appTsxPath = path.join(webSrcDir(root), "App.tsx");
      let appTsx = await fs.readFile(appTsxPath, "utf8");
      if (!appTsx.includes("./pages/SignUp")) {
        if (!appTsx.includes("// forgejs:page-imports") || !appTsx.includes("{/* forgejs:routes */}")) {
          log.error("apps/web/src/App.tsx has been modified and no longer has the forgejs markers. Wire up the routes manually.");
          process.exitCode = 1;
          return;
        }
        appTsx = appTsx
          .replace(
            "// forgejs:page-imports",
            `import SignUp from "./pages/SignUp";\nimport SignIn from "./pages/SignIn";\n// forgejs:page-imports`
          )
          .replace(
            "{/* forgejs:routes */}",
            `<Route path="/sign-up" element={<SignUp />} />\n        <Route path="/sign-in" element={<SignIn />} />\n        {/* forgejs:routes */}`
          );
        await fs.writeFile(appTsxPath, appTsx, "utf8");
      }

      if (anyCopied) {
        log.success("Added SignUp/SignIn pages, routed at /sign-up and /sign-in.");
      } else {
        log.info("Pages already existed; routes are wired up.");
      }
    });

  program
    .command("user:role <email> <role>")
    .description("Set a user's RBAC role by email (e.g. `forgejs user:role jane@example.com admin`)")
    .action(async (email: string, role: string) => {
      if (!SAFE_EMAIL.test(email)) {
        log.error(`Invalid email "${email}" - must be a valid email address.`);
        process.exitCode = 1;
        return;
      }
      try { assertSafeName(role, "role"); } catch (err) {
        log.error((err as Error).message);
        process.exitCode = 1;
        return;
      }

      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);

      if (!config.auth || config.auth.strategy === "none") {
        log.error("This project has no auth strategy configured - there's no User model/role to set.");
        process.exitCode = 1;
        return;
      }

      const cwd = apiDir(root);
      const env = await loadEnvFile(cwd);
      try {
        await run("npx", ["tsx", setUserRoleScript, apiSrcDir(root), email, role], cwd, env);
      } catch (err) {
        log.error((err as Error).message);
        process.exitCode = 1;
      }
    });
}
