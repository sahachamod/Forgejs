import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Walk up from this module's location to find the CLI package's own root.
 * Deliberately not a fixed `../..` offset: tsup bundles every source file
 * into a single dist/index.js, while `tsx src/index.ts` (dev mode) keeps
 * the original nested src/ layout - the two have different __dirname depths.
 */
function findPackageRoot(startDir: string): string {
  let dir = startDir;
  while (true) {
    const pkgJsonPath = path.join(dir, "package.json");
    if (fs.existsSync(pkgJsonPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));
        if (pkg.bin && Object.prototype.hasOwnProperty.call(pkg.bin, "forgejs")) return dir;
      } catch {
        // ignore malformed package.json and keep walking up
      }
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new Error("Could not locate the forgejs CLI package root.");
    }
    dir = parent;
  }
}

export const packageRoot = findPackageRoot(__dirname);
export const templatesRoot = path.join(packageRoot, "templates");
export const projectTemplateDir = path.join(templatesRoot, "project");
export const componentsTemplateDir = path.join(templatesRoot, "components");
export const componentsRegistryFile = path.join(componentsTemplateDir, "registry.json");
export const dbDriversDir = path.join(templatesRoot, "db-drivers");
export const authTemplatesDir = path.join(templatesRoot, "auth");
export const scriptsDir = path.join(templatesRoot, "scripts");

export function cwdPath(...segments: string[]): string {
  return path.resolve(process.cwd(), ...segments);
}
