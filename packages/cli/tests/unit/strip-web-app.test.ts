import fs from "fs-extra";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { stripWebApp } from "../../src/commands/new.js";
import { createProjectFixture, removeFixture } from "../helpers.js";

describe("stripWebApp (--api-only)", () => {
  const fixtures: string[] = [];

  afterEach(async () => {
    await Promise.all(fixtures.splice(0).map(removeFixture));
  });

  async function fixture() {
    const dir = await createProjectFixture();
    fixtures.push(dir);
    return dir;
  }

  it("removes apps/web entirely", async () => {
    const targetDir = await fixture();
    expect(await fs.pathExists(path.join(targetDir, "apps", "web"))).toBe(true);

    await stripWebApp(targetDir);

    expect(await fs.pathExists(path.join(targetDir, "apps", "web"))).toBe(false);
  });

  it("removes the dev:web script but keeps dev:api", async () => {
    const targetDir = await fixture();
    await stripWebApp(targetDir);

    const pkg = await fs.readJSON(path.join(targetDir, "package.json"));
    expect(pkg.scripts).not.toHaveProperty("dev:web");
    expect(pkg.scripts).toHaveProperty("dev:api");
  });

  it("removes the web CI job but keeps api and security", async () => {
    const targetDir = await fixture();
    // ci.yml is copied under a dotfile-safe "github" dir name; `forgejs new` renames
    // it to .github before stripWebApp runs, so replicate that here too.
    await fs.move(path.join(targetDir, "github"), path.join(targetDir, ".github"));

    await stripWebApp(targetDir);

    const ci = await fs.readFile(path.join(targetDir, ".github", "workflows", "ci.yml"), "utf8");
    expect(ci).not.toContain("web:");
    expect(ci).toContain("api:");
    expect(ci).toContain("security:");
  });

  it("is a no-op on the CI file if apps/web's job text doesn't match exactly (already edited)", async () => {
    const targetDir = await fixture();
    await fs.move(path.join(targetDir, "github"), path.join(targetDir, ".github"));
    const ciPath = path.join(targetDir, ".github", "workflows", "ci.yml");
    const ci = await fs.readFile(ciPath, "utf8");
    // Change only the web job's own line, so it no longer matches the constant
    // WEB_CI_JOB text stripWebApp compares against byte-for-byte.
    await fs.writeFile(ciPath, ci.replace("- run: npm run build --workspace=apps/web", "- run: npm run build --workspace=apps/web -- --mode production"));

    await stripWebApp(targetDir);

    const after = await fs.readFile(ciPath, "utf8");
    expect(after).toContain("web:");
  });
});
