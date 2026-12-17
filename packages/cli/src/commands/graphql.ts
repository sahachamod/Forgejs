import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const SCHEMA = `const schema = \`
  type Query {
    hello: String
    health: HealthCheck
  }

  type HealthCheck {
    status: String!
    timestamp: String!
  }
\`;

export default schema;
`;

const RESOLVERS = `const resolvers = {
  Query: {
    hello: () => "Hello from ForgeJS GraphQL!",
    health: () => ({
      status: "ok",
      timestamp: new Date().toISOString(),
    }),
  },
};

export default resolvers;
`;

const PLUGIN = `import type { FastifyInstance } from "fastify";
import mercurius from "mercurius";
import schema from "../graphql/schema.js";
import resolvers from "../graphql/resolvers.js";

export default async function graphqlPlugin(fastify: FastifyInstance) {
  await fastify.register(mercurius, {
    schema,
    resolvers,
    graphiql: process.env.NODE_ENV !== "production",
    path: "/graphql",
  });

  fastify.log.info("GraphQL endpoint: /graphql");
  if (process.env.NODE_ENV !== "production") {
    fastify.log.info("GraphiQL IDE:     /graphiql");
  }
}
`;

export function registerGraphqlCommand(program: Command) {
  program
    .command("graphql:init")
    .description("Add a GraphQL layer (Mercurius) alongside the REST API")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const gqlDir = path.join(srcDir, "graphql");
      if (await fs.pathExists(gqlDir)) {
        log.warn("GraphQL already initialized (graphql/ directory exists).");
        return;
      }

      await fs.ensureDir(gqlDir);
      await fs.writeFile(path.join(gqlDir, "schema.ts"), SCHEMA, "utf8");
      log.success("Created apps/api/src/graphql/schema.ts");

      await fs.writeFile(path.join(gqlDir, "resolvers.ts"), RESOLVERS, "utf8");
      log.success("Created apps/api/src/graphql/resolvers.ts");

      const pluginPath = path.join(srcDir, "plugins", "graphql.ts");
      await fs.ensureDir(path.dirname(pluginPath));
      await fs.writeFile(pluginPath, PLUGIN, "utf8");
      log.success("Created apps/api/src/plugins/graphql.ts");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = {
          ...pkg.dependencies,
          mercurius: "^15.0.0",
        };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added mercurius to apps/api/package.json");
      }

      log.title("GraphQL initialized!");
      console.log("  Endpoint:  /graphql");
      console.log("  GraphiQL:  /graphiql (dev only)");
      console.log("");
      console.log("  Next steps:");
      console.log("  1. npm install");
      console.log("  2. Register the plugin in your app bootstrap:");
      console.log('     import graphqlPlugin from "./plugins/graphql.js";');
      console.log("     await app.register(graphqlPlugin);");
      console.log("  3. Add types to schema.ts, resolvers to resolvers.ts");
    });
}
