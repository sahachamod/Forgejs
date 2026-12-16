import { spawn } from "node:child_process";

const WIN = process.platform === "win32";
const WIN_META = /[&|<>^"()%!]/;

function sanitizeWinArgs(args: string[]): string[] {
  if (!WIN) return args;
  return args.map((a) => (WIN_META.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a));
}

export function run(cmd: string, args: string[], cwd: string, env?: Record<string, string>): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, sanitizeWinArgs(args), {
      cwd,
      stdio: "inherit",
      shell: WIN,
      env: env ? { ...process.env, ...env } : process.env,
    });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(" ")} exited with ${code}`))));
    child.on("error", reject);
  });
}

export interface CaptureResult {
  code: number;
  stdout: string;
  stderr: string;
}

/** Like run(), but captures stdout/stderr instead of inheriting them - never rejects on a non-zero exit, so the caller can inspect `code`. */
export function runCapture(cmd: string, args: string[], cwd: string): Promise<CaptureResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, sanitizeWinArgs(args), {
      cwd,
      stdio: ["ignore", "pipe", "pipe"],
      shell: WIN,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("exit", (code) => resolve({ code: code ?? 1, stdout, stderr }));
    child.on("error", reject);
  });
}
