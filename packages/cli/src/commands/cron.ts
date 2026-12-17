import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";
import { run } from "../utils/exec.js";

const CRON_RUNNER = `import type { ScheduledTask } from "../app/Schedules/Scheduler.js";

async function loadTasks(): Promise<ScheduledTask[]> {
  try {
    const mod = await import("../app/Schedules/Scheduler.js");
    return mod.tasks ?? [];
  } catch {
    return [];
  }
}

function parseCron(cron: string): { match: (date: Date) => boolean } {
  const parts = cron.split(" ");
  if (parts.length !== 5) throw new Error(\`Invalid cron: \${cron}\`);
  const [min, hour, dom, month, dow] = parts;

  function matches(value: number, field: string): boolean {
    if (field === "*") return true;
    if (field.includes("/")) {
      const step = Number(field.split("/")[1]);
      return value % step === 0;
    }
    if (field.includes(",")) return field.split(",").map(Number).includes(value);
    if (field.includes("-")) {
      const [lo, hi] = field.split("-").map(Number);
      return value >= lo && value <= hi;
    }
    return value === Number(field);
  }

  return {
    match: (date: Date) =>
      matches(date.getMinutes(), min) &&
      matches(date.getHours(), hour) &&
      matches(date.getDate(), dom) &&
      matches(date.getMonth() + 1, month) &&
      matches(date.getDay(), dow),
  };
}

async function main() {
  const tasks = await loadTasks();
  if (tasks.length === 0) {
    console.log("[cron] No scheduled tasks found. Create one: forgejs make:schedule");
    process.exit(0);
  }

  console.log(\`[cron] Loaded \${tasks.length} scheduled task(s):\`);
  for (const task of tasks) {
    console.log(\`  - \${task.name} (\${task.cron})\`);
  }
  console.log("[cron] Scheduler running. Press Ctrl+C to stop.\\n");

  const parsedTasks = tasks.map((t) => ({ ...t, parsed: parseCron(t.cron) }));

  setInterval(async () => {
    const now = new Date();
    for (const task of parsedTasks) {
      if (task.parsed.match(now)) {
        console.log(\`[cron] Running: \${task.name} at \${now.toISOString()}\`);
        try {
          await task.handle();
          console.log(\`[cron] Completed: \${task.name}\`);
        } catch (err) {
          console.error(\`[cron] Failed: \${task.name}\`, err);
        }
      }
    }
  }, 60_000);
}

main().catch(console.error);
`;

export function registerCronCommand(program: Command) {
  program
    .command("cron:start")
    .description("Start the cron scheduler to run tasks created with make:schedule")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const schedulerPath = path.join(srcDir, "app", "Schedules", "Scheduler.ts");
      if (!(await fs.pathExists(schedulerPath))) {
        log.error("No Scheduler found. Create a schedule first: forgejs make:schedule MyTask");
        process.exitCode = 1;
        return;
      }

      const cronPath = path.join(srcDir, "workers", "cron.ts");
      if (!(await fs.pathExists(cronPath))) {
        await fs.ensureDir(path.dirname(cronPath));
        await fs.writeFile(cronPath, CRON_RUNNER, "utf8");
        log.success("Created apps/api/src/workers/cron.ts");
      }

      log.info("Starting cron scheduler...");
      try {
        await run("npx", ["tsx", "src/workers/cron.ts"], apiRoot, { stdio: "inherit" });
      } catch {
        log.warn("Cron scheduler exited.");
      }
    });
}
