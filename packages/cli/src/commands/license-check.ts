import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot } from "../utils/project.js";

const COPYLEFT = new Set(["GPL-2.0", "GPL-3.0", "AGPL-3.0", "LGPL-2.1", "LGPL-3.0", "EUPL-1.2", "SSPL-1.0"]);
const PERMISSIVE = new Set(["MIT", "ISC", "BSD-2-Clause", "BSD-3-Clause", "Apache-2.0", "0BSD", "Unlicense", "CC0-1.0", "BlueOak-1.0.0"]);

function classifyLicense(license: string): "permissive" | "copyleft" | "unknown" {
  if (PERMISSIVE.has(license)) return "permissive";
  if (COPYLEFT.has(license)) return "copyleft";
  return "unknown";
}

export function registerLicenseCheckCommand(program: Command) {
  program
    .command("license:check")
    .description("Audit dependency licenses for compliance (MIT, GPL, etc.)")
    .option("--strict", "Fail on any copyleft or unknown license")
    .action(async (opts: { strict?: boolean }) => {
      const root = findProjectRoot(process.cwd());
      const dirs = ["apps/api", "apps/web", "apps/mobile"].map((d) => path.join(root, d));
      const existing = [];
      for (const d of dirs) {
        if (await fs.pathExists(path.join(d, "node_modules"))) existing.push(d);
      }

      if (existing.length === 0) {
        log.error("No node_modules found. Run npm install first.");
        process.exitCode = 1;
        return;
      }

      const results: { name: string; version: string; license: string; classification: string; path: string }[] = [];

      for (const dir of existing) {
        const nmDir = path.join(dir, "node_modules");
        const entries = await fs.readdir(nmDir);

        for (const entry of entries) {
          if (entry.startsWith(".") || entry.startsWith("@")) {
            if (entry.startsWith("@")) {
              const scopeDir = path.join(nmDir, entry);
              const scopeEntries = await fs.readdir(scopeDir);
              for (const se of scopeEntries) {
                const pkgPath = path.join(scopeDir, se, "package.json");
                if (await fs.pathExists(pkgPath)) {
                  const pkg = await fs.readJSON(pkgPath);
                  const license = pkg.license ?? "UNKNOWN";
                  results.push({
                    name: `${entry}/${se}`,
                    version: pkg.version ?? "?",
                    license,
                    classification: classifyLicense(license),
                    path: path.relative(root, path.dirname(pkgPath)),
                  });
                }
              }
            }
            continue;
          }

          const pkgPath = path.join(nmDir, entry, "package.json");
          if (await fs.pathExists(pkgPath)) {
            const pkg = await fs.readJSON(pkgPath);
            const license = pkg.license ?? "UNKNOWN";
            results.push({
              name: entry,
              version: pkg.version ?? "?",
              license,
              classification: classifyLicense(license),
              path: path.relative(root, path.dirname(pkgPath)),
            });
          }
        }
      }

      const copyleft = results.filter((r) => r.classification === "copyleft");
      const unknown = results.filter((r) => r.classification === "unknown");
      const permissive = results.filter((r) => r.classification === "permissive");

      log.title("License Audit");
      console.log(`  Total packages: ${results.length}`);
      console.log(`  \x1b[32mPermissive: ${permissive.length}\x1b[0m`);
      console.log(`  \x1b[33mUnknown:    ${unknown.length}\x1b[0m`);
      console.log(`  \x1b[31mCopyleft:   ${copyleft.length}\x1b[0m`);

      if (copyleft.length > 0) {
        console.log("\n  Copyleft licenses (may require source disclosure):");
        for (const r of copyleft) {
          console.log(`    \x1b[31m!\x1b[0m ${r.name}@${r.version} — ${r.license}`);
        }
      }

      if (unknown.length > 0) {
        console.log("\n  Unknown/non-standard licenses:");
        for (const r of unknown.slice(0, 20)) {
          console.log(`    \x1b[33m?\x1b[0m ${r.name}@${r.version} — ${r.license}`);
        }
        if (unknown.length > 20) console.log(`    ... and ${unknown.length - 20} more`);
      }

      if (opts.strict && (copyleft.length > 0 || unknown.length > 0)) {
        log.error("Strict mode: copyleft or unknown licenses found.");
        process.exitCode = 1;
      } else if (copyleft.length > 0) {
        log.warn("Review copyleft dependencies before distributing.");
      } else {
        log.success("All licenses look good!");
      }
    });
}
