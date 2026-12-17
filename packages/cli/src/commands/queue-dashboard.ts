import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const BULL_BOARD_PLUGIN = `import type { FastifyInstance } from "fastify";
import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter.js";
import { FastifyAdapter } from "@bull-board/fastify";
import { Queue } from "bullmq";
import IORedis from "ioredis";

export default async function queueDashboard(fastify: FastifyInstance) {
  const connection = new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
    maxRetriesPerRequest: null,
  });

  // Auto-discover queues or list them manually
  const queueNames = (process.env.QUEUE_NAMES ?? "default").split(",").map((n) => n.trim());
  const queues = queueNames.map((name) => new Queue(name, { connection }));

  const serverAdapter = new FastifyAdapter();
  serverAdapter.setBasePath("/admin/queues");

  createBullBoard({
    queues: queues.map((q) => new BullMQAdapter(q)),
    serverAdapter,
  });

  await fastify.register(serverAdapter.registerPlugin(), { prefix: "/admin/queues" });
  fastify.log.info("Queue dashboard available at /admin/queues");
}
`;

export function registerQueueDashboardCommand(program: Command) {
  program
    .command("queue:dashboard")
    .description("Add Bull Board UI for monitoring background jobs")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const pluginPath = path.join(srcDir, "plugins", "queue-dashboard.ts");
      if (await fs.pathExists(pluginPath)) {
        log.warn("Queue dashboard already initialized.");
        return;
      }

      await fs.ensureDir(path.dirname(pluginPath));
      await fs.writeFile(pluginPath, BULL_BOARD_PLUGIN, "utf8");
      log.success("Created apps/api/src/plugins/queue-dashboard.ts");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = {
          ...pkg.dependencies,
          "@bull-board/api": "^6.0.0",
          "@bull-board/fastify": "^6.0.0",
        };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added @bull-board packages to package.json");
      }

      log.title("Queue dashboard initialized!");
      console.log("  Dashboard: http://localhost:4000/admin/queues");
      console.log("");
      console.log("  Register:");
      console.log('    import queueDashboard from "./plugins/queue-dashboard.js";');
      console.log("    await app.register(queueDashboard);");
      console.log("");
      console.log("  Set QUEUE_NAMES=default,emails,notifications in .env");
    });
}
