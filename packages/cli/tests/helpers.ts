import fs from "fs-extra";
import os from "node:os";
import path from "node:path";
import { projectTemplateDir } from "../src/utils/paths.js";
import { walkAndReplace } from "../src/commands/new.js";

/**
 * Copies the real project template into a fresh temp dir and replaces
 * __APP_NAME__ placeholders, exactly like `forgejs new` does before wiring
 * up a DB driver / auth strategy - so unit tests exercise the real template
 * files, not a hand-written stand-in that could drift from them.
 */
export async function createProjectFixture(appName = "fixture-app"): Promise<string> {
  const targetDir = await fs.mkdtemp(path.join(os.tmpdir(), "forgejs-test-"));
  await fs.copy(projectTemplateDir, targetDir);
  await walkAndReplace(targetDir, appName);
  return targetDir;
}

export async function removeFixture(dir: string): Promise<void> {
  await fs.remove(dir);
}
