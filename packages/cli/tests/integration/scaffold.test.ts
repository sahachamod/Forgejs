import fs from "fs-extra";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { DB_DRIVERS, type DbDriver } from "../../src/utils/database.js";
import { AUTH_STRATEGIES, type AuthStrategy } from "../../src/utils/auth.js";
import { packageRoot } from "../../src/utils/paths.js";

/**
 * Scaffolds a real project with the built CLI, installs it, type-checks it,
 * and boots the API to hit /api/health - the same checks done by hand every
 * time a feature shipped this session, now automated.
 *
 * Set FORGEJS_TEST_DB / FORGEJS_TEST_AUTH to run a single combination (this
 * is how the CI matrix invokes it, one combo per job, each with its own
 * service container). Unset, it runs every --db x --auth combination in
 * sequence - slow, but useful for a full local sweep before a release.
 */

const cliEntry = path.join(packageRoot, "dist", "index.js");

const dbsToRun = process.env.FORGEJS_TEST_DB ? [process.env.FORGEJS_TEST_DB as DbDriver] : DB_DRIVERS;
const authsToRun = process.env.FORGEJS_TEST_AUTH ? [process.env.FORGEJS_TEST_AUTH as AuthStrategy] : AUTH_STRATEGIES;

// A live DB server to actually connect to is only available in CI's matrix
// jobs (via service containers whose connection env vars are set there).
// Locally, without those, boot-check is skipped for drivers that need one -
// type-check still runs regardless, with no DB connection required for it.
function hasLiveService(driver: DbDriver): boolean {
  if (driver === "sqlite" || driver === "none") return true;
  if (driver === "mongodb") return Boolean(process.env.MONGODB_URI);
  return Boolean(process.env.DATABASE_URL || process.env.DB_HOST);
}

function run(cmd: string, args: string[], cwd: string): Promise<{ code: number; output: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd, shell: process.platform === "win32" });
    let output = "";
    child.stdout.on("data", (c) => (output += c.toString()));
    child.stderr.on("data", (c) => (output += c.toString()));
    child.on("error", reject);
    child.on("exit", (code) => resolve({ code: code ?? 1, output }));
  });
}

async function waitForHealth(port: number, timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/health`);
      if (res.ok) return true;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

describe("forgejs new (integration)", () => {
  const cleanup: string[] = [];

  afterEach(async () => {
    await Promise.all(cleanup.splice(0).map((dir) => fs.remove(dir)));
  });

  for (const driver of dbsToRun) {
    for (const auth of authsToRun) {
      it(`scaffolds, installs, type-checks${hasLiveService(driver) ? ", and boots" : ""} (--db ${driver} --auth ${auth})`, async () => {
        const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "forgejs-it-"));
        cleanup.push(tmpRoot);
        const appName = "demo";
        const targetDir = path.join(tmpRoot, appName);

        const newResult = await run(
          "node",
          [cliEntry, "new", appName, "--db", driver, "--auth", auth, "--no-install"],
          tmpRoot
        );
        expect(newResult.code, newResult.output).toBe(0);
        expect(await fs.pathExists(targetDir)).toBe(true);

        const install = await run("npm", ["install", "--no-audit", "--no-fund"], targetDir);
        expect(install.code, install.output).toBe(0);

        const apiTypecheck = await run("npx", ["tsc", "--noEmit"], path.join(targetDir, "apps", "api"));
        expect(apiTypecheck.code, apiTypecheck.output).toBe(0);

        const webTypecheck = await run("npx", ["tsc", "-b"], path.join(targetDir, "apps", "web"));
        expect(webTypecheck.code, webTypecheck.output).toBe(0);

        if (!hasLiveService(driver)) return;

        const port = 4100 + Math.floor(Math.random() * 400);
        const child = spawn("npm", ["run", "dev"], {
          cwd: path.join(targetDir, "apps", "api"),
          env: { ...process.env, PORT: String(port) },
          shell: process.platform === "win32",
        });
        let bootOutput = "";
        child.stdout.on("data", (c) => (bootOutput += c.toString()));
        child.stderr.on("data", (c) => (bootOutput += c.toString()));

        try {
          const healthy = await waitForHealth(port, 20_000);
          expect(healthy, bootOutput).toBe(true);
        } finally {
          child.kill();
        }
      });
    }
  }
});
