import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, apiDir } from "../utils/project.js";
import { run } from "../utils/exec.js";

const TINKER_SCRIPT = `// ForgeJS Tinker — interactive REPL with project context
import repl from "node:repl";
import path from "node:path";
import fs from "fs-extra";

console.log("\\x1b[35m⚡ ForgeJS Tinker\\x1b[0m — interactive project REPL");
console.log("\\x1b[2m  Models, services, and utilities are auto-loaded.\\x1b[0m");
console.log("\\x1b[2m  Type .help for commands, .exit to quit.\\x1b[0m\\n");

const r = repl.start({
  prompt: "forgejs> ",
  useColors: true,
  preview: true,
});

// Inject commonly used modules
r.context.fs = fs;
r.context.path = path;

// Auto-discover and load models
const modelsDir = path.resolve("src/app/Models");
if (fs.existsSync(modelsDir)) {
  const models = fs.readdirSync(modelsDir).filter((f: string) => f.endsWith(".ts") && f !== "index.ts");
  for (const file of models) {
    const name = file.replace(".ts", "");
    try {
      const mod = await import(path.join(modelsDir, file));
      r.context[name] = mod.default ?? mod[name] ?? mod;
      console.log(\`  Loaded model: \${name}\`);
    } catch {}
  }
}

// Auto-discover and load services
const servicesDir = path.resolve("src/app/Services");
if (fs.existsSync(servicesDir)) {
  const services = fs.readdirSync(servicesDir).filter((f: string) => f.endsWith(".ts"));
  for (const file of services) {
    const name = file.replace(".ts", "");
    try {
      const mod = await import(path.join(servicesDir, file));
      r.context[name] = mod.default ?? mod[name] ?? mod;
      console.log(\`  Loaded service: \${name}\`);
    } catch {}
  }
}

console.log("");
`;

export function registerTinkerCommand(program: Command) {
  program
    .command("tinker")
    .description("Open an interactive REPL with project models and services loaded")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const apiRoot = apiDir(root);

      const tinkerPath = path.join(apiRoot, "src", "tinker.ts");
      if (!(await fs.pathExists(tinkerPath))) {
        await fs.ensureDir(path.dirname(tinkerPath));
        await fs.writeFile(tinkerPath, TINKER_SCRIPT, "utf8");
        log.success("Created apps/api/src/tinker.ts");
      }

      log.info("Starting ForgeJS Tinker...");
      try {
        await run("npx", ["tsx", "src/tinker.ts"], apiRoot, { stdio: "inherit" });
      } catch {
        log.warn("Tinker exited. Make sure tsx is installed: npm install -D tsx");
      }
    });
}
