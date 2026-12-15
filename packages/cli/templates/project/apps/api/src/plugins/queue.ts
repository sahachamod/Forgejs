import fs from "node:fs";
import path from "node:path";
import type { FastifyInstance } from "fastify";
import type { Job } from "../app/Jobs/Job.js";

interface QueuedTask {
  job: string;
  payload: unknown;
}

const QUEUE_FILE = path.join(process.cwd(), "storage", "queue.jsonl");

/**
 * Runs jobs in-process but persists the pending list to disk (storage/queue.jsonl),
 * so a crash or restart mid-processing replays whatever didn't finish. Jobs are
 * looked up by name in the registry passed in here (see src/app/Jobs/index.ts),
 * since a JSON file can't hold a class instance. Still single-process, in order,
 * no retries/backoff - for that, or to scale past one process, swap this for
 * BullMQ + Redis.
 */
export class Queue {
  private tasks: QueuedTask[] = [];
  private draining = false;

  constructor(
    private jobs: Record<string, Job<unknown>>,
    private onError: (error: unknown) => void
  ) {
    this.loadFromDisk();
  }

  dispatch<T>(jobName: string, payload: T): void {
    this.tasks.push({ job: jobName, payload });
    this.persist();
    void this.drain();
  }

  private loadFromDisk() {
    if (!fs.existsSync(QUEUE_FILE)) return;
    const lines = fs.readFileSync(QUEUE_FILE, "utf8").split("\n").filter(Boolean);
    this.tasks = lines.map((line) => JSON.parse(line) as QueuedTask);
    if (this.tasks.length > 0) void this.drain();
  }

  private persist() {
    fs.mkdirSync(path.dirname(QUEUE_FILE), { recursive: true });
    const body = this.tasks.map((t) => JSON.stringify(t)).join("\n");
    fs.writeFileSync(QUEUE_FILE, this.tasks.length > 0 ? `${body}\n` : "");
  }

  private async drain() {
    if (this.draining) return;
    this.draining = true;
    while (this.tasks.length > 0) {
      const task = this.tasks[0];
      const job = this.jobs[task.job];
      try {
        if (!job) throw new Error(`No job registered for "${task.job}" - check src/app/Jobs/index.ts`);
        await job.handle(task.payload);
      } catch (error) {
        this.onError(error);
      }
      this.tasks.shift();
      this.persist();
    }
    this.draining = false;
  }
}

declare module "fastify" {
  interface FastifyInstance {
    queue: Queue;
  }
}

export async function registerQueue(fastify: FastifyInstance, jobs: Record<string, Job<unknown>>) {
  const queue = new Queue(jobs, (error) => fastify.log.error(error));
  fastify.decorate("queue", queue);
}
