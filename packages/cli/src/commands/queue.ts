import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const QUEUE_CONFIG = `export interface QueueConfig {
  connection: {
    host: string;
    port: number;
    password?: string;
  };
  defaultJobOptions: {
    attempts: number;
    backoff: { type: string; delay: number };
    removeOnComplete: number;
    removeOnFail: number;
  };
}

export const queueConfig: QueueConfig = {
  connection: {
    host: process.env.REDIS_HOST ?? "localhost",
    port: Number(process.env.REDIS_PORT ?? 6379),
    password: process.env.REDIS_PASSWORD || undefined,
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 1000 },
    removeOnComplete: 100,
    removeOnFail: 500,
  },
};
`;

const QUEUE_SERVICE = `import { Queue, Worker, Job } from "bullmq";
import { queueConfig } from "../../config/queue.js";

const queues = new Map<string, Queue>();
const workers = new Map<string, Worker>();

export function getQueue(name: string): Queue {
  if (!queues.has(name)) {
    queues.set(
      name,
      new Queue(name, {
        connection: queueConfig.connection,
        defaultJobOptions: queueConfig.defaultJobOptions,
      })
    );
  }
  return queues.get(name)!;
}

export function dispatch(queueName: string, jobName: string, data: unknown): Promise<Job> {
  return getQueue(queueName).add(jobName, data);
}

export function registerWorker(
  queueName: string,
  handler: (job: Job) => Promise<void>,
  concurrency = 1
): Worker {
  const worker = new Worker(queueName, handler, {
    connection: queueConfig.connection,
    concurrency,
  });

  worker.on("completed", (job) => {
    console.log(\`[queue] Job \${job.id} on "\${queueName}" completed\`);
  });

  worker.on("failed", (job, err) => {
    console.error(\`[queue] Job \${job?.id} on "\${queueName}" failed: \${err.message}\`);
  });

  workers.set(queueName, worker);
  return worker;
}

export async function shutdown(): Promise<void> {
  for (const [, w] of workers) await w.close();
  for (const [, q] of queues) await q.close();
}
`;

const WORKER_BOOTSTRAP = `import { registerWorker } from "../app/Services/Queue.js";

// Import your job handlers here
// import { handleSendEmail } from "../app/Jobs/SendEmailJob.js";

// Register workers
// registerWorker("emails", handleSendEmail, 2);

// Graceful shutdown
process.on("SIGTERM", async () => {
  const { shutdown } = await import("../app/Services/Queue.js");
  await shutdown();
  process.exit(0);
});

console.log("[worker] Queue worker started. Waiting for jobs...");
`;

const ENV_VARS = `
# ── Queue (BullMQ) ──────────────────────────────────────────────────
REDIS_HOST=localhost
REDIS_PORT=6379
# REDIS_PASSWORD=
`;

export function registerQueueCommand(program: Command) {
  program
    .command("queue:init")
    .description("Add BullMQ job queue with Redis for background processing")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const configPath = path.join(srcDir, "config", "queue.ts");
      if (await fs.pathExists(configPath)) {
        log.warn("Queue already initialized (config/queue.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(configPath));
      await fs.writeFile(configPath, QUEUE_CONFIG, "utf8");
      log.success("Created apps/api/src/config/queue.ts");

      const servicePath = path.join(srcDir, "app", "Services", "Queue.ts");
      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, QUEUE_SERVICE, "utf8");
      log.success("Created apps/api/src/app/Services/Queue.ts");

      const workerPath = path.join(srcDir, "workers", "index.ts");
      await fs.ensureDir(path.dirname(workerPath));
      await fs.writeFile(workerPath, WORKER_BOOTSTRAP, "utf8");
      log.success("Created apps/api/src/workers/index.ts");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = { ...pkg.dependencies, bullmq: "^5.0.0" };
        pkg.scripts = { ...pkg.scripts, "worker": "tsx src/workers/index.ts" };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added bullmq + worker script to apps/api/package.json");
      }

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("REDIS_HOST")) {
          await fs.appendFile(envPath, ENV_VARS);
        }
      }
      const envFile = path.join(apiRoot, ".env");
      if (await fs.pathExists(envFile)) {
        const existing = await fs.readFile(envFile, "utf8");
        if (!existing.includes("REDIS_HOST")) {
          await fs.appendFile(envFile, ENV_VARS);
        }
      }

      log.title("Queue initialized!");
      console.log("  Config:   apps/api/src/config/queue.ts");
      console.log("  Service:  apps/api/src/app/Services/Queue.ts");
      console.log("  Worker:   apps/api/src/workers/index.ts");
      console.log("");
      console.log("  Next steps:");
      console.log("  1. npm install");
      console.log("  2. Create a job: forgejs make:job SendEmail");
      console.log("  3. Start worker: npm run worker --workspace=apps/api");
      console.log("");
      console.log("  Dispatch from anywhere:");
      console.log('    import { dispatch } from "../app/Services/Queue.js";');
      console.log('    await dispatch("emails", "send-welcome", { to: "user@example.com" });');
    });
}
