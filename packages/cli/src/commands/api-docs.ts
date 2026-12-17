import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const SWAGGER_PLUGIN = `import type { FastifyInstance } from "fastify";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";

export default async function docsPlugin(fastify: FastifyInstance) {
  await fastify.register(fastifySwagger, {
    openapi: {
      info: {
        title: process.env.APP_NAME ?? "ForgeJS API",
        description: "Auto-generated API documentation",
        version: process.env.npm_package_version ?? "1.0.0",
      },
      servers: [
        { url: process.env.APP_URL ?? "http://localhost:4000", description: "Development" },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
    },
  });

  await fastify.register(fastifySwaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: true,
      tryItOutEnabled: true,
    },
  });

  fastify.log.info("API docs available at /docs");
}
`;

export function registerApiDocsCommand(program: Command) {
  program
    .command("api:docs")
    .description("Add Swagger UI API documentation at /docs")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const pluginPath = path.join(srcDir, "plugins", "docs.ts");
      if (await fs.pathExists(pluginPath)) {
        log.warn("API docs already initialized.");
        return;
      }

      await fs.ensureDir(path.dirname(pluginPath));
      await fs.writeFile(pluginPath, SWAGGER_PLUGIN, "utf8");
      log.success("Created apps/api/src/plugins/docs.ts");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = {
          ...pkg.dependencies,
          "@fastify/swagger": "^9.0.0",
          "@fastify/swagger-ui": "^5.0.0",
        };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added @fastify/swagger + UI to package.json");
      }

      log.title("API docs initialized!");
      console.log("  Documentation: http://localhost:4000/docs");
      console.log("");
      console.log("  Register plugin:");
      console.log('    import docsPlugin from "./plugins/docs.js";');
      console.log("    await app.register(docsPlugin);");
      console.log("");
      console.log("  Add schemas to routes for auto-documentation:");
      console.log("    fastify.get('/users', { schema: {");
      console.log("      response: { 200: UsersSchema }");
      console.log("    }}, handler);");
    });
}
