import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { packageRoot } from "../utils/paths.js";
import { run, runCapture } from "../utils/exec.js";

export function registerUpgradeCommand(program: Command) {
  program
    .command("upgrade")
    .description("Self-update ForgeJS CLI to the latest version")
    .option("--check", "Only check for updates, don't install")
    .action(async (opts: { check?: boolean }) => {
      const pkgJson = await fs.readJSON(path.join(packageRoot, "package.json"));
      const currentVersion = pkgJson.version as string;

      log.info(`Current version: v${currentVersion}`);

      let latestVersion: string;
      try {
        const { stdout } = await runCapture("npm", ["view", "forgejs", "version"]);
        latestVersion = stdout.trim();
      } catch {
        log.warn("Could not check npm registry. Are you offline?");
        return;
      }

      if (latestVersion === currentVersion) {
        log.success("You're already on the latest version!");
        return;
      }

      log.info(`New version available: v${latestVersion}`);

      if (opts.check) {
        console.log(`\n  Run \`forgejs upgrade\` to update.`);
        return;
      }

      log.info("Updating ForgeJS CLI...");
      try {
        await run("npm", ["install", "-g", `forgejs@${latestVersion}`], process.cwd(), { stdio: "inherit" });
        log.success(`Updated to v${latestVersion}!`);
      } catch {
        log.error("Update failed. Try manually: npm install -g forgejs@latest");
        process.exitCode = 1;
      }
    });
}
