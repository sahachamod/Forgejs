import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot } from "../utils/project.js";
import { run } from "../utils/exec.js";

const A11Y_CONFIG = `import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

const pages = [
  "/",
  "/login",
  "/register",
  // Add more pages to audit
];

for (const page of pages) {
  test(\`accessibility audit: \${page}\`, async ({ page: p }) => {
    await p.goto(page);
    const results = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const violations = results.violations;
    if (violations.length > 0) {
      console.log(\`\\nAccessibility violations on \${page}:\`);
      for (const v of violations) {
        console.log(\`  [\${v.impact}] \${v.id}: \${v.description}\`);
        console.log(\`    Help: \${v.helpUrl}\`);
        for (const node of v.nodes.slice(0, 3)) {
          console.log(\`    Target: \${node.target.join(", ")}\`);
        }
      }
    }

    expect(
      violations.filter((v) => v.impact === "critical" || v.impact === "serious"),
      \`Critical/serious a11y violations on \${page}\`
    ).toHaveLength(0);
  });
}
`;

export function registerA11yCommand(program: Command) {
  program
    .command("a11y:audit")
    .description("Run accessibility audit with axe-core against your web app")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const webDir = path.join(root, "apps", "web");

      if (!(await fs.pathExists(webDir))) {
        log.error("No apps/web directory found.");
        process.exitCode = 1;
        return;
      }

      const testDir = path.join(root, "tests", "a11y");
      const testPath = path.join(testDir, "accessibility.spec.ts");
      if (!(await fs.pathExists(testPath))) {
        await fs.ensureDir(testDir);
        await fs.writeFile(testPath, A11Y_CONFIG, "utf8");
        log.success("Created tests/a11y/accessibility.spec.ts");
      }

      const webPkgPath = path.join(webDir, "package.json");
      if (await fs.pathExists(webPkgPath)) {
        const pkg = await fs.readJSON(webPkgPath);
        let updated = false;
        if (!pkg.devDependencies?.["@axe-core/playwright"]) {
          pkg.devDependencies = { ...pkg.devDependencies, "@axe-core/playwright": "^4.10.0" };
          updated = true;
        }
        if (!pkg.devDependencies?.["@playwright/test"]) {
          pkg.devDependencies = { ...pkg.devDependencies, "@playwright/test": "^1.48.0" };
          updated = true;
        }
        if (updated) {
          await fs.writeJSON(webPkgPath, pkg, { spaces: 2 });
          log.success("Added @axe-core/playwright to devDependencies");
        }
      }

      log.title("Accessibility audit setup!");
      console.log("  Test file: tests/a11y/accessibility.spec.ts");
      console.log("");
      console.log("  Run the audit:");
      console.log("    npm install");
      console.log("    npx playwright test tests/a11y/");
      console.log("");
      console.log("  WCAG levels checked: 2.0 A, 2.0 AA, 2.1 A, 2.1 AA");
      console.log("  Edit the test to add more pages to audit.");
    });
}
