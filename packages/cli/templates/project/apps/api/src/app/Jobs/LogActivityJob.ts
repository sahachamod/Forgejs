import type { Job } from "./Job.js";

interface LogActivityPayload {
  message: string;
}

/**
 * Dispatch with: fastify.queue.dispatch(logActivityJob, { message: "..." });
 */
export class LogActivityJob implements Job<LogActivityPayload> {
  async handle(payload: LogActivityPayload) {
    console.log(`[job] ${payload.message}`);
  }
}

export default new LogActivityJob();
