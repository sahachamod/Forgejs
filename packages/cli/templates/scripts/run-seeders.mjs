import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [, , seedersDirArg, onlyArg] = process.argv;

if (!seedersDirArg) {
  console.error("Usage: run-seeders.mjs <seedersDir> [onlyNameOrSlug]");
  process.exit(1);
}

const seedersDir = path.resolve(seedersDirArg);
const only = onlyArg && onlyArg !== "__all__" ? onlyArg.toLowerCase() : null;

if (!fs.existsSync(seedersDir)) {
  console.log(`No seeders directory found at ${seedersDir}`);
  process.exit(0);
}

const files = fs
  .readdirSync(seedersDir)
  .filter((f) => (f.endsWith(".ts") || f.endsWith(".js")) && !f.startsWith("."));

if (files.length === 0) {
  console.log(`No seeders found in ${seedersDir}`);
  process.exit(0);
}

let ranAny = false;

for (const file of files) {
  const base = file.replace(/\.(ts|js)$/, "");
  if (only && !base.toLowerCase().includes(only)) continue;

  const mod = await import(pathToFileURL(path.join(seedersDir, file)).href);
  const runner = mod.run ?? mod.default?.run;
  if (typeof runner !== "function") {
    console.warn(`Skipping ${file}: no run() export`);
    continue;
  }

  console.log(`Seeding: ${file}`);
  await runner();
  ranAny = true;
}

if (!ranAny) {
  console.log(only ? `No seeder matched "${only}"` : "Nothing to seed.");
}

console.log("Done.");
