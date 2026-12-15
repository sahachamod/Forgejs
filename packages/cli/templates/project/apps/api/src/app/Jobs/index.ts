import type { Job } from "./Job.js";
import { LogActivityJob } from "./LogActivityJob.js";
// forgejs:job-imports

/**
 * Jobs are looked up here by name when the Redis-backed queue's Worker picks
 * one up (see plugins/queue.ts). `forgejs make:job <Name>` adds an entry
 * here automatically.
 */
export const jobs: Record<string, Job<unknown>> = {
  LogActivityJob: new LogActivityJob(),
  // forgejs:job-registry
};
