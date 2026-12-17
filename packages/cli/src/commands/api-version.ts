import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot } from "../utils/project.js";
import { assertSafeName } from "../utils/strings.js";

export function registerApiVersionCommand(program: Command) {
  program
    .command("api:version <version>")
    .description("Create a versioned API route group (e.g. v2 creates /api/v2/)")
    .action(async (version: string) => {
      try {
        assertSafeName(version, "version");
      } catch (err) {
        log.error((err as Error).message);
        process.exitCode = 1;
        return;
      }

      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const versionDir = path.join(srcDir, "routes", version);

      if (await fs.pathExists(versionDir)) {
        log.warn(`Route group ${version} already exists.`);
        return;
      }

      await fs.ensureDir(versionDir);

      const indexContent = `import type { FastifyInstance } from "fastify";

// Import your ${version} route modules here
// import exampleRoutes from "./example.js";

// forgejs:${version}-imports

export default async function ${version}Routes(fastify: FastifyInstance) {
  // Register ${version} routes
  // await fastify.register(exampleRoutes);

  // forgejs:${version}-register

  fastify.get("/", async () => ({ api: "${version}", status: "ok" }));
}
`;
      await fs.writeFile(path.join(versionDir, "index.ts"), indexContent, "utf8");
      log.success(`Created apps/api/src/routes/${version}/index.ts`);

      const mainRoutesPath = path.join(srcDir, "routes", "index.ts");
      if (await fs.pathExists(mainRoutesPath)) {
        let content = await fs.readFile(mainRoutesPath, "utf8");
        const importLine = `import ${version}Routes from "./${version}/index.js";`;
        const registerLine = `  await fastify.register(${version}Routes, { prefix: "/api/${version}" });`;

        if (!content.includes(importLine)) {
          content = content
            .replace("// forgejs:imports", `${importLine}\n// forgejs:imports`)
            .replace("  // forgejs:register", `${registerLine}\n  // forgejs:register`);
          await fs.writeFile(mainRoutesPath, content, "utf8");
          log.success(`Registered /api/${version}/ in routes/index.ts`);
        }
      }

      log.title(`API version ${version} created!`);
      console.log(`  Routes:  apps/api/src/routes/${version}/`);
      console.log(`  Prefix:  /api/${version}/`);
      console.log(`\n  Add routes in apps/api/src/routes/${version}/index.ts`);
    });
}
