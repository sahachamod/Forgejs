import fs from "fs-extra";
import path from "node:path";
import prompts from "prompts";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig } from "../utils/project.js";

type CIProvider = "github" | "gitlab";

const GITHUB_ACTIONS = (name: string, hasDb: boolean) => `name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
${hasDb ? `
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: ${name}_test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
` : ""}
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - run: npm ci

      - name: Lint
        run: npm run lint --if-present

      - name: Type check
        run: npm run typecheck --if-present

      - name: Unit tests
        run: npm test --if-present
${hasDb ? `        env:
          DATABASE_URL: postgres://test:test@localhost:5432/${name}_test` : ""}

      - name: Build
        run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    steps:
      - uses: actions/checkout@v4
      - run: echo "Add your deployment steps here"
`;

const GITLAB_CI = (name: string, hasDb: boolean) => `stages:
  - test
  - build
  - deploy

variables:
  NODE_IMAGE: node:20-alpine
${hasDb ? `  POSTGRES_DB: ${name}_test
  POSTGRES_USER: test
  POSTGRES_PASSWORD: test
  DATABASE_URL: postgres://test:test@postgres:5432/${name}_test` : ""}

test:
  stage: test
  image: $NODE_IMAGE
${hasDb ? `  services:
    - postgres:16` : ""}
  cache:
    paths:
      - node_modules/
  script:
    - npm ci
    - npm run lint --if-present
    - npm run typecheck --if-present
    - npm test --if-present

build:
  stage: build
  image: $NODE_IMAGE
  cache:
    paths:
      - node_modules/
  script:
    - npm ci
    - npm run build
  artifacts:
    paths:
      - apps/api/dist/
      - apps/web/dist/

deploy:
  stage: deploy
  only:
    - main
  script:
    - echo "Add your deployment steps here"
`;

export function registerCiCommand(program: Command) {
  program
    .command("ci:init")
    .description("Generate CI/CD pipeline config (GitHub Actions or GitLab CI)")
    .option("--provider <provider>", "CI provider: github | gitlab")
    .action(async (opts: { provider?: string }) => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const hasDb = config.database.driver !== "none";

      let provider: CIProvider;
      const providers: CIProvider[] = ["github", "gitlab"];

      if (opts.provider) {
        if (!providers.includes(opts.provider as CIProvider)) {
          log.error(`Unknown provider "${opts.provider}". Choose: ${providers.join(", ")}`);
          process.exitCode = 1;
          return;
        }
        provider = opts.provider as CIProvider;
      } else if (process.stdin.isTTY) {
        const answer = await prompts({
          type: "select",
          name: "provider",
          message: "Which CI provider?",
          choices: [
            { title: "GitHub Actions", value: "github" },
            { title: "GitLab CI", value: "gitlab" },
          ],
        });
        if (!answer.provider) return;
        provider = answer.provider as CIProvider;
      } else {
        provider = "github";
      }

      if (provider === "github") {
        const dir = path.join(root, ".github", "workflows");
        const filePath = path.join(dir, "ci.yml");
        if (await fs.pathExists(filePath)) {
          log.warn("GitHub Actions workflow already exists (.github/workflows/ci.yml).");
          return;
        }
        await fs.ensureDir(dir);
        await fs.writeFile(filePath, GITHUB_ACTIONS(config.name, hasDb), "utf8");
        log.success("Created .github/workflows/ci.yml");
      } else {
        const filePath = path.join(root, ".gitlab-ci.yml");
        if (await fs.pathExists(filePath)) {
          log.warn("GitLab CI config already exists (.gitlab-ci.yml).");
          return;
        }
        await fs.writeFile(filePath, GITLAB_CI(config.name, hasDb), "utf8");
        log.success("Created .gitlab-ci.yml");
      }

      log.title(`${provider === "github" ? "GitHub Actions" : "GitLab CI"} pipeline created!`);
      console.log(`  DB integration tests: ${hasDb ? "enabled (PostgreSQL service)" : "skipped (no database)"}`);
      console.log("  Edit the deploy stage to add your deployment steps.");
    });
}
