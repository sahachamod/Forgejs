import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import chalk from "chalk";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig, apiDir } from "../utils/project.js";
import { loadEnvFile } from "../utils/env.js";
import { run } from "../utils/exec.js";

type Severity = "pass" | "warn" | "fail" | "info";

interface Finding {
  severity: Severity;
  message: string;
}

const ICONS: Record<Severity, string> = {
  pass: chalk.green("✓"),
  warn: chalk.yellow("!"),
  fail: chalk.red("✗"),
  info: chalk.cyan("i"),
};

function checkSecret(findings: Finding[], env: Record<string, string>, key: string, insecureDefault: string) {
  const value = env[key];
  if (!value || value === insecureDefault) {
    findings.push({
      severity: "fail",
      message: `${key} is unset or still the insecure default - the app refuses to boot in production like this. Set it to a strong random value.`,
    });
  } else {
    findings.push({ severity: "pass", message: `${key} is set to a non-default value.` });
  }
}

function checkDbCredentials(findings: Finding[], env: Record<string, string>, driver: string) {
  if (env.DATABASE_URL) {
    findings.push({ severity: "pass", message: "DATABASE_URL is set (overrides individual DB_* vars)." });
    return;
  }
  const defaultPassword = driver === "postgres" ? "postgres" : "";
  if (!env.DB_PASSWORD || env.DB_PASSWORD === defaultPassword) {
    findings.push({
      severity: "fail",
      message: `DB_PASSWORD is unset or still the default ${driver} password - the app refuses to boot in production like this.`,
    });
  } else {
    findings.push({ severity: "pass", message: "DB_PASSWORD is set to a non-default value." });
  }
}

async function checkRedisExposure(findings: Finding[], root: string) {
  const composePath = path.join(root, "compose.yaml");
  if (!(await fs.pathExists(composePath))) return;
  const lines = (await fs.readFile(composePath, "utf8")).split("\n");
  const redisIndex = lines.findIndex((l) => /^\s{2}redis:\s*$/.test(l));
  if (redisIndex === -1) return;
  const serviceIndent = lines[redisIndex].match(/^\s*/)?.[0].length ?? 0;
  let exposed = false;
  for (let i = redisIndex + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === "") continue;
    const indent = line.match(/^\s*/)?.[0].length ?? 0;
    if (indent <= serviceIndent) break;
    const trimmed = line.trim();
    if (trimmed.startsWith("#")) continue;
    if (/^ports:\s*$/.test(trimmed) || /^-\s*["']?\d+:\d+/.test(trimmed)) {
      exposed = true;
    }
  }
  findings.push(
    exposed
      ? {
          severity: "fail",
          message: "compose.yaml publishes Redis's port to the host - remove the `ports:` mapping under the redis service unless you've added a password.",
        }
      : { severity: "pass", message: "Redis isn't exposed to the host in compose.yaml." }
  );
}

async function checkEnvGitignored(findings: Finding[], root: string, apiRoot: string, hasEnvFile: boolean) {
  if (!hasEnvFile) return;
  const gitignorePath = path.join(root, ".gitignore");
  const apiGitignorePath = path.join(apiRoot, ".gitignore");
  const content =
    ((await fs.pathExists(gitignorePath)) ? await fs.readFile(gitignorePath, "utf8") : "") +
    ((await fs.pathExists(apiGitignorePath)) ? await fs.readFile(apiGitignorePath, "utf8") : "");
  const ignored = content.split("\n").some((line) => line.trim() === ".env" || line.trim() === "**/.env");
  findings.push(
    ignored
      ? { severity: "pass", message: ".env is gitignored." }
      : { severity: "fail", message: ".env exists but isn't gitignored - your secrets could end up committed. Add `.env` to .gitignore." }
  );
}

async function checkDependencies(findings: Finding[], root: string) {
  const nodeModules = path.join(root, "node_modules");
  if (!(await fs.pathExists(nodeModules))) {
    findings.push({ severity: "info", message: "Dependencies aren't installed yet - run `npm install` first to include a dependency audit." });
    return;
  }
  log.dim("Running `npm audit --omit=dev --audit-level=high`...\n");
  try {
    await run("npm", ["audit", "--omit=dev", "--audit-level=high"], root);
    findings.push({ severity: "pass", message: "No high/critical vulnerabilities in production dependencies (npm audit --omit=dev)." });
  } catch {
    findings.push({
      severity: "fail",
      message: "npm audit found high/critical vulnerabilities in production dependencies - see the output above. Run `npm audit --omit=dev` for details.",
    });
  }
}

export function registerAuditCommand(program: Command) {
  program
    .command("audit")
    .description("Check this project's security posture before you deploy it - secrets, CORS, DB creds, exposed Redis, and dependency vulnerabilities")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const apiRoot = apiDir(root);
      const env = await loadEnvFile(apiRoot);
      const hasEnvFile = await fs.pathExists(path.join(apiRoot, ".env"));

      const findings: Finding[] = [];
      log.title(`Security audit: ${config.name}`);

      if (!hasEnvFile) {
        findings.push({
          severity: "warn",
          message:
            "No apps/api/.env found - copy .env.example to .env and set real secrets before deploying. Remaining checks below assume everything is still unset.",
        });
      }

      const strategy = config.auth?.strategy ?? "none";
      if (strategy === "jwt") {
        checkSecret(findings, env, "JWT_SECRET", "forgejs-dev-jwt-secret-please-change-in-production");
      } else if (strategy === "session") {
        checkSecret(findings, env, "SESSION_SECRET", "forgejs-dev-session-secret-please-change-in-production");
      }

      const driver = config.database.driver;
      if (driver === "postgres" || driver === "mysql") {
        checkDbCredentials(findings, env, driver);
      }

      if (!env.CORS_ORIGIN) {
        findings.push({
          severity: "fail",
          message: "CORS_ORIGIN is unset - the app refuses to boot in production without it, and there's no safe default.",
        });
      } else {
        findings.push({ severity: "pass", message: `CORS_ORIGIN is set (${env.CORS_ORIGIN}).` });
      }

      await checkRedisExposure(findings, root);
      await checkEnvGitignored(findings, root, apiRoot, hasEnvFile);

      if (!env.SENTRY_DSN) {
        findings.push({
          severity: "info",
          message: "SENTRY_DSN is unset - no error tracking yet. You'll be flying blind on production errors until it's set.",
        });
      }
      if (!env.OTEL_EXPORTER_OTLP_ENDPOINT) {
        findings.push({ severity: "info", message: "OTEL_EXPORTER_OTLP_ENDPOINT is unset - no distributed tracing yet (/metrics still works regardless)." });
      }
      if ((env.MAIL_DRIVER ?? "log") === "log") {
        findings.push({ severity: "info", message: 'MAIL_DRIVER is "log" - no real email is sent. Set MAIL_DRIVER=smtp + SMTP_* before you need real delivery.' });
      }

      await checkDependencies(findings, root);

      for (const f of findings) {
        console.log(`${ICONS[f.severity]} ${f.message}`);
      }

      const fails = findings.filter((f) => f.severity === "fail").length;
      const warns = findings.filter((f) => f.severity === "warn").length;
      console.log("");
      if (fails > 0) {
        log.error(`${fails} issue(s) that will break or weaken production. Fix these before deploying.`);
        process.exitCode = 1;
      } else if (warns > 0) {
        log.warn(`${warns} warning(s) - review before deploying.`);
      } else {
        log.success("No security issues found.");
      }
    });
}
