import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig } from "../utils/project.js";

const PLAYWRIGHT_CONFIG = `import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
`;

function sampleSpec(hasAuth: boolean): string {
  const authTests = hasAuth
    ? `
  test("sign in page loads", async ({ page }) => {
    await page.goto("/sign-in");
    await expect(page.locator("h1, h2, [data-testid=sign-in-title]")).toBeVisible();
  });

  test("sign up page loads", async ({ page }) => {
    await page.goto("/sign-up");
    await expect(page.locator("h1, h2, [data-testid=sign-up-title]")).toBeVisible();
  });
`
    : "";

  return `import { test, expect } from "@playwright/test";

test.describe("App", () => {
  test("homepage loads", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/.+/);
  });

  test("API health check", async ({ request }) => {
    const response = await request.get("http://localhost:4000/api/health");
    expect(response.ok()).toBeTruthy();
  });
${authTests}
  test("404 page for unknown route", async ({ page }) => {
    await page.goto("/this-does-not-exist");
    await expect(page.locator("body")).toContainText(/not found|404/i);
  });
});
`;
}

export function registerE2eCommand(program: Command) {
  program
    .command("test:e2e")
    .description("Set up Playwright for end-to-end testing with generated specs")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);

      const e2eDir = path.join(root, "e2e");
      if (await fs.pathExists(e2eDir)) {
        log.warn("E2E tests already initialized (e2e/ directory exists).");
        return;
      }

      await fs.ensureDir(e2eDir);

      const configPath = path.join(root, "playwright.config.ts");
      await fs.writeFile(configPath, PLAYWRIGHT_CONFIG, "utf8");
      log.success("Created playwright.config.ts");

      const hasAuth = config.auth?.strategy !== undefined && config.auth.strategy !== "none";
      await fs.writeFile(path.join(e2eDir, "app.spec.ts"), sampleSpec(hasAuth), "utf8");
      log.success("Created e2e/app.spec.ts");

      const pkgPath = path.join(root, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.devDependencies = {
          ...pkg.devDependencies,
          "@playwright/test": "^1.48.0",
        };
        pkg.scripts = {
          ...pkg.scripts,
          "test:e2e": "playwright test",
          "test:e2e:ui": "playwright test --ui",
        };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added Playwright to package.json");
      }

      log.title("E2E tests initialized!");
      console.log("  Config:  playwright.config.ts");
      console.log("  Tests:   e2e/");
      console.log("");
      console.log("  Next steps:");
      console.log("  1. npm install");
      console.log("  2. npx playwright install");
      console.log("  3. npm run test:e2e");
      console.log("");
      console.log("  Interactive mode: npm run test:e2e:ui");
    });
}
