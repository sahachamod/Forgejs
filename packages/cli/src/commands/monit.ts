import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot } from "../utils/project.js";

const MONIT_PLUGIN = `import type { FastifyInstance } from "fastify";
import { cpus, totalmem, freemem, loadavg, uptime } from "node:os";

interface Metrics {
  uptime: number;
  requests: { total: number; errors: number; active: number };
  responseTime: { avg: number; min: number; max: number };
  system: { cpuCount: number; loadAvg: number[]; memTotal: number; memFree: number; memUsed: number };
  process: { pid: number; memoryMB: number; uptimeSeconds: number };
}

let totalRequests = 0;
let totalErrors = 0;
let activeRequests = 0;
let responseTimes: number[] = [];

export default async function monitPlugin(fastify: FastifyInstance) {
  fastify.addHook("onRequest", async () => {
    totalRequests++;
    activeRequests++;
  });

  fastify.addHook("onResponse", async (_request, reply) => {
    activeRequests--;
    const elapsed = reply.elapsedTime;
    responseTimes.push(elapsed);
    if (responseTimes.length > 1000) responseTimes = responseTimes.slice(-500);
    if (reply.statusCode >= 500) totalErrors++;
  });

  fastify.get("/api/monit", async () => {
    const mem = process.memoryUsage();
    const avg = responseTimes.length > 0
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
      : 0;

    const metrics: Metrics = {
      uptime: uptime(),
      requests: { total: totalRequests, errors: totalErrors, active: activeRequests },
      responseTime: {
        avg: Math.round(avg * 100) / 100,
        min: responseTimes.length > 0 ? Math.min(...responseTimes) : 0,
        max: responseTimes.length > 0 ? Math.max(...responseTimes) : 0,
      },
      system: {
        cpuCount: cpus().length,
        loadAvg: loadavg(),
        memTotal: totalmem(),
        memFree: freemem(),
        memUsed: totalmem() - freemem(),
      },
      process: {
        pid: process.pid,
        memoryMB: Math.round(mem.heapUsed / 1024 / 1024 * 100) / 100,
        uptimeSeconds: Math.round(process.uptime()),
      },
    };

    return metrics;
  });

  fastify.log.info("Process monitor available at /api/monit");
}
`;

export function registerMonitCommand(program: Command) {
  program
    .command("monit")
    .description("Add a real-time process monitoring endpoint (/api/monit)")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);

      const pluginPath = path.join(srcDir, "plugins", "monit.ts");
      if (await fs.pathExists(pluginPath)) {
        log.warn("Process monitor already initialized.");
        return;
      }

      await fs.ensureDir(path.dirname(pluginPath));
      await fs.writeFile(pluginPath, MONIT_PLUGIN, "utf8");
      log.success("Created apps/api/src/plugins/monit.ts");

      log.title("Process monitor initialized!");
      console.log("  Endpoint: GET /api/monit");
      console.log("  Returns: uptime, requests, response times, CPU, memory");
      console.log("");
      console.log("  Register:");
      console.log('    import monitPlugin from "./plugins/monit.js";');
      console.log("    await app.register(monitPlugin);");
    });
}
