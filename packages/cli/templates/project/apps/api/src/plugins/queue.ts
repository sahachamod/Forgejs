import { Redis } from "ioredis";
import { Queue as BullQueue, Worker } from "bullmq";
import type { FastifyInstance } from "fastify";
import type { Job } from "../app/Jobs/Job.js";

const QUEUE_NAME = "forgejs";

function createConnection(): Redis {
  // BullMQ needs maxRetriesPerRequest disabled on the connection it blocks on.
  return new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", { maxRetriesPerRequest: null });
}

export interface DispatchOptions {
  /** Retries on failure before it's left in the dead-letter (failed) set for inspection. Default 3. */
  attempts?: number;
  /** Delay before the job is first attempted. */
  delayMs?: number;
}

/**
 * Thin wrapper over a BullMQ Queue - real retries with exponential backoff,
 * durable in Redis (survives a restart, and is shared across however many
 * API instances you run), and a Worker in this same process picks jobs off
 * it. Run a dedicated worker process instead if you need to scale job
 * throughput independently of the API.
 */
export class Queue {
  constructor(
    private bullQueue: BullQueue,
    private onError: (error: unknown) => void
  ) {}

  dispatch<T extends object>(jobName: string, payload: T, opts?: DispatchOptions): void {
    this.bullQueue
      .add(jobName, payload, {
        attempts: opts?.attempts ?? 3,
        backoff: { type: "exponential", delay: 1000 },
        delay: opts?.delayMs,
        removeOnComplete: 1000,
        removeOnFail: 5000,
      })
      .catch((error) => this.onError(error));
  }
}

declare module "fastify" {
  interface FastifyInstance {
    queue: Queue;
  }
}

export async function registerQueue(fastify: FastifyInstance, jobs: Record<string, Job<unknown>>) {
  const queueConnection = createConnection();
  const workerConnection = createConnection();

  const bullQueue = new BullQueue(QUEUE_NAME, { connection: queueConnection });
  const worker = new Worker(
    QUEUE_NAME,
    async (job) => {
      const handler = jobs[job.name];
      if (!handler) throw new Error(`No job registered for "${job.name}" - check src/app/Jobs/index.ts`);
      await handler.handle(job.data);
    },
    { connection: workerConnection }
  );

  worker.on("failed", (job, error) => fastify.log.error({ job: job?.name, err: error }, "job failed"));

  fastify.decorate("queue", new Queue(bullQueue, (error) => fastify.log.error(error)));

  fastify.addHook("onClose", async () => {
    await worker.close();
    await bullQueue.close();
    queueConnection.disconnect();
    workerConnection.disconnect();
  });
}
