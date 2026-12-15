import type { Job } from "./Job.js";
import { LogActivityJob } from "./LogActivityJob.js";
// forgejs:job-imports

/**
 * Jobs are looked up here by name when the queue replays whatever's still
 * in storage/queue.jsonl after a restart. `forgejs make:job <Name>` adds
 * an entry here automatically.
 */
export const jobs: Record<string, Job<unknown>> = {
  LogActivityJob: new LogActivityJob(),
  // forgejs:job-registry
};
