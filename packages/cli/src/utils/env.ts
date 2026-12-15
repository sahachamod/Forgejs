import fs from "fs-extra";
import path from "node:path";

/** Minimal .env parser - no external dependency needed for KEY=VALUE lines. */
export async function loadEnvFile(dir: string, fileName = ".env"): Promise<Record<string, string>> {
  const filePath = path.join(dir, fileName);
  if (!(await fs.pathExists(filePath))) return {};

  const content = await fs.readFile(filePath, "utf8");
  const vars: Record<string, string> = {};

  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    vars[key] = value;
  }

  return vars;
}
