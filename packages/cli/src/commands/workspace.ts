import fs from "fs-extra";
import path from "node:path";
import prompts from "prompts";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot } from "../utils/project.js";

type PackageType = "api" | "web" | "shared" | "worker";

const TEMPLATES: Record<PackageType, { pkgJson: (name: string) => Record<string, unknown>; files: Record<string, string> }> = {
  api: {
    pkgJson: (name) => ({
      name: `@project/${name}`,
      version: "0.0.0",
      private: true,
      type: "module",
      scripts: { dev: "tsx watch src/index.ts", build: "tsup src/index.ts --format esm --dts" },
      dependencies: { fastify: "^5.0.0" },
      devDependencies: { tsx: "^4.0.0", tsup: "^8.0.0", typescript: "^5.0.0" },
    }),
    files: {
      "src/index.ts": `import Fastify from "fastify";

const app = Fastify({ logger: true });

app.get("/health", async () => ({ status: "healthy" }));

const PORT = Number(process.env.PORT ?? 4001);
app.listen({ port: PORT, host: "0.0.0.0" }).then(() => {
  console.log(\`Service running at http://localhost:\${PORT}\`);
});
`,
      "tsconfig.json": JSON.stringify({
        compilerOptions: {
          target: "ES2022", module: "ESNext", moduleResolution: "bundler",
          strict: true, esModuleInterop: true, outDir: "dist", rootDir: "src",
        },
        include: ["src"],
      }, null, 2),
    },
  },
  web: {
    pkgJson: (name) => ({
      name: `@project/${name}`,
      version: "0.0.0",
      private: true,
      type: "module",
      scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
      dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" },
      devDependencies: { vite: "^6.0.0", "@vitejs/plugin-react": "^4.0.0", typescript: "^5.0.0" },
    }),
    files: {
      "src/main.tsx": `import { createRoot } from "react-dom/client";

function App() {
  return <div className="p-8"><h1 className="text-3xl font-bold">New workspace package</h1></div>;
}

createRoot(document.getElementById("root")!).render(<App />);
`,
      "index.html": `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>App</title></head>
<body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body>
</html>`,
      "tsconfig.json": JSON.stringify({
        compilerOptions: {
          target: "ES2022", module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx",
          strict: true, esModuleInterop: true, outDir: "dist", rootDir: "src",
        },
        include: ["src"],
      }, null, 2),
    },
  },
  shared: {
    pkgJson: (name) => ({
      name: `@project/${name}`,
      version: "0.0.0",
      private: true,
      type: "module",
      main: "dist/index.js",
      types: "dist/index.d.ts",
      scripts: { build: "tsup src/index.ts --format esm --dts" },
      devDependencies: { tsup: "^8.0.0", typescript: "^5.0.0" },
    }),
    files: {
      "src/index.ts": `export function greet(name: string): string {
  return \`Hello, \${name}!\`;
}
`,
      "tsconfig.json": JSON.stringify({
        compilerOptions: {
          target: "ES2022", module: "ESNext", moduleResolution: "bundler",
          strict: true, declaration: true, outDir: "dist", rootDir: "src",
        },
        include: ["src"],
      }, null, 2),
    },
  },
  worker: {
    pkgJson: (name) => ({
      name: `@project/${name}`,
      version: "0.0.0",
      private: true,
      type: "module",
      scripts: { start: "tsx src/index.ts", dev: "tsx watch src/index.ts", build: "tsup src/index.ts --format esm" },
      devDependencies: { tsx: "^4.0.0", tsup: "^8.0.0", typescript: "^5.0.0" },
    }),
    files: {
      "src/index.ts": `console.log("Worker started");

async function processJob(job: unknown): Promise<void> {
  console.log("Processing job:", job);
  // TODO: Implement worker logic
}

// Simple polling loop
async function main() {
  while (true) {
    // TODO: Fetch jobs from queue
    await new Promise((r) => setTimeout(r, 5000));
  }
}

main().catch(console.error);
`,
      "tsconfig.json": JSON.stringify({
        compilerOptions: {
          target: "ES2022", module: "ESNext", moduleResolution: "bundler",
          strict: true, outDir: "dist", rootDir: "src",
        },
        include: ["src"],
      }, null, 2),
    },
  },
};

export function registerWorkspaceCommand(program: Command) {
  program
    .command("workspace:add")
    .description("Add a new package to the monorepo (api, web, shared, or worker)")
    .argument("<name>", "Package name")
    .option("-t, --type <type>", "Package type: api | web | shared | worker")
    .action(async (name: string, opts: { type?: string }) => {
      const root = findProjectRoot(process.cwd());
      const types: PackageType[] = ["api", "web", "shared", "worker"];

      let pkgType: PackageType;

      if (opts.type) {
        if (!types.includes(opts.type as PackageType)) {
          log.error(`Unknown type "${opts.type}". Choose: ${types.join(", ")}`);
          process.exitCode = 1;
          return;
        }
        pkgType = opts.type as PackageType;
      } else if (process.stdin.isTTY) {
        const answer = await prompts({
          type: "select",
          name: "type",
          message: "Package type?",
          choices: [
            { title: "API service (Fastify)", value: "api" },
            { title: "Web app (React + Vite)", value: "web" },
            { title: "Shared library", value: "shared" },
            { title: "Background worker", value: "worker" },
          ],
        });
        if (!answer.type) return;
        pkgType = answer.type as PackageType;
      } else {
        pkgType = "shared";
      }

      const pkgDir = path.join(root, "apps", name);
      if (await fs.pathExists(pkgDir)) {
        log.warn(`Package "${name}" already exists at apps/${name}`);
        return;
      }

      const template = TEMPLATES[pkgType];
      await fs.ensureDir(pkgDir);

      await fs.writeJSON(path.join(pkgDir, "package.json"), template.pkgJson(name), { spaces: 2 });

      for (const [filePath, content] of Object.entries(template.files)) {
        const fullPath = path.join(pkgDir, filePath);
        await fs.ensureDir(path.dirname(fullPath));
        await fs.writeFile(fullPath, content, "utf8");
      }

      const rootPkgPath = path.join(root, "package.json");
      if (await fs.pathExists(rootPkgPath)) {
        const rootPkg = await fs.readJSON(rootPkgPath);
        const workspaces: string[] = rootPkg.workspaces ?? [];
        const entry = `apps/${name}`;
        if (!workspaces.includes(entry)) {
          workspaces.push(entry);
          rootPkg.workspaces = workspaces;
          await fs.writeJSON(rootPkgPath, rootPkg, { spaces: 2 });
          log.success(`Added apps/${name} to root workspaces`);
        }
      }

      log.title(`Workspace package "${name}" created!`);
      console.log(`  Type:     ${pkgType}`);
      console.log(`  Location: apps/${name}/`);
      console.log("");
      console.log("  Next steps:");
      console.log("    npm install");
      console.log(`    cd apps/${name} && npm run dev`);
    });
}
