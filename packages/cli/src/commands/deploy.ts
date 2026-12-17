import fs from "fs-extra";
import path from "node:path";
import prompts from "prompts";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig, apiDir } from "../utils/project.js";
import { run } from "../utils/exec.js";

type DeployTarget = "docker" | "railway" | "fly" | "render";

const DEPLOY_LABELS: Record<DeployTarget, string> = {
  docker: "Docker (build & push image)",
  railway: "Railway",
  fly: "Fly.io",
  render: "Render",
};

const FLY_TOML = (appName: string) => `app = "${appName}"
primary_region = "iad"

[build]
  dockerfile = "Dockerfile"

[http_service]
  internal_port = 4000
  force_https = true
  auto_stop_machines = true
  auto_start_machines = true
  min_machines_running = 0

[env]
  NODE_ENV = "production"
  PORT = "4000"
`;

const RENDER_YAML = (appName: string) => `services:
  - type: web
    name: ${appName}
    runtime: docker
    dockerfilePath: ./Dockerfile
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: "4000"
`;

const RAILWAY_JSON = `{
  "$schema": "https://schema.railway.com/v2.json",
  "build": {
    "builder": "DOCKERFILE",
    "dockerfilePath": "Dockerfile"
  },
  "deploy": {
    "startCommand": "node apps/api/dist/index.js",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
`;

export function registerDeployCommand(program: Command) {
  program
    .command("deploy")
    .description("Generate deployment config or deploy to Railway, Fly.io, Render, or Docker")
    .option("--target <platform>", "Deploy target: docker | railway | fly | render")
    .option("--dry-run", "Generate config files without deploying")
    .action(async (opts: { target?: string; dryRun?: boolean }) => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);

      let target: DeployTarget;
      const targets: DeployTarget[] = ["docker", "railway", "fly", "render"];

      if (opts.target) {
        if (!targets.includes(opts.target as DeployTarget)) {
          log.error(`Unknown target "${opts.target}". Choose: ${targets.join(", ")}`);
          process.exitCode = 1;
          return;
        }
        target = opts.target as DeployTarget;
      } else if (process.stdin.isTTY) {
        const answer = await prompts({
          type: "select",
          name: "target",
          message: "Where do you want to deploy?",
          choices: targets.map((t) => ({ title: DEPLOY_LABELS[t], value: t })),
        });
        if (!answer.target) {
          log.warn("No target selected.");
          return;
        }
        target = answer.target as DeployTarget;
      } else {
        log.error("Pass --target <docker|railway|fly|render>");
        process.exitCode = 1;
        return;
      }

      log.title(`Deploying ${config.name} to ${DEPLOY_LABELS[target]}`);

      if (!(await fs.pathExists(path.join(root, "Dockerfile")))) {
        log.warn("No Dockerfile found at project root. Run `forgejs new` or add one manually.");
      }

      if (target === "docker") {
        const tag = `${config.name}:latest`;
        if (opts.dryRun) {
          log.info(`Dry run: would build Docker image "${tag}"`);
          return;
        }
        log.info("Building Docker image...");
        await run("docker", ["build", "-t", tag, "."], root);
        log.success(`Built image: ${tag}`);
        console.log(`\n  Run:  docker run -p 4000:4000 --env-file apps/api/.env ${tag}`);
        console.log(`  Push: docker tag ${tag} <registry>/${tag} && docker push <registry>/${tag}`);
      }

      if (target === "railway") {
        const configPath = path.join(root, "railway.json");
        await fs.writeFile(configPath, RAILWAY_JSON, "utf8");
        log.success("Created railway.json");
        if (opts.dryRun) {
          log.info("Dry run complete. Run `railway up` to deploy.");
          return;
        }
        log.info("Deploying to Railway...");
        try {
          await run("railway", ["up"], root);
          log.success("Deployed to Railway!");
        } catch {
          log.warn("Railway CLI not found. Install it: npm install -g @railway/cli");
          console.log("  Then: railway login && railway up");
        }
      }

      if (target === "fly") {
        const tomlPath = path.join(root, "fly.toml");
        if (!(await fs.pathExists(tomlPath))) {
          await fs.writeFile(tomlPath, FLY_TOML(config.name), "utf8");
          log.success("Created fly.toml");
        }
        if (opts.dryRun) {
          log.info("Dry run complete. Run `fly deploy` to deploy.");
          return;
        }
        log.info("Deploying to Fly.io...");
        try {
          await run("fly", ["deploy"], root);
          log.success("Deployed to Fly.io!");
        } catch {
          log.warn("Fly CLI not found. Install it: curl -L https://fly.io/install.sh | sh");
          console.log("  Then: fly auth login && fly launch");
        }
      }

      if (target === "render") {
        const yamlPath = path.join(root, "render.yaml");
        await fs.writeFile(yamlPath, RENDER_YAML(config.name), "utf8");
        log.success("Created render.yaml");
        if (opts.dryRun) {
          log.info("Dry run complete. Push to your Render-connected repo to deploy.");
          return;
        }
        log.info("Render deploys automatically on git push to your connected repo.");
        console.log("  Push your code and Render will pick up render.yaml.");
      }
    });
}
