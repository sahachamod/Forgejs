import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot } from "../utils/project.js";
import { runCapture } from "../utils/exec.js";

export function registerChangelogCommand(program: Command) {
  program
    .command("changelog:generate")
    .description("Auto-generate CHANGELOG.md from conventional commits")
    .option("--from <tag>", "Starting git tag or commit")
    .option("--to <ref>", "Ending ref", "HEAD")
    .action(async (opts: { from?: string; to: string }) => {
      const root = findProjectRoot(process.cwd());

      let fromRef = opts.from;
      if (!fromRef) {
        try {
          const { stdout } = await runCapture("git", ["describe", "--tags", "--abbrev=0"], root);
          fromRef = stdout.trim();
        } catch {
          fromRef = "";
        }
      }

      const range = fromRef ? `${fromRef}..${opts.to}` : opts.to;
      const { stdout: rawLog } = await runCapture("git", [
        "log", range, "--pretty=format:%H|%s|%an|%aI",
      ], root);

      if (!rawLog.trim()) {
        log.warn("No commits found in range.");
        return;
      }

      const lines = rawLog.trim().split("\n");
      const categories: Record<string, string[]> = {
        feat: [],
        fix: [],
        perf: [],
        refactor: [],
        docs: [],
        test: [],
        chore: [],
        other: [],
      };

      for (const line of lines) {
        const [hash, subject] = line.split("|");
        const short = hash.slice(0, 7);
        const match = subject.match(/^(\w+)(?:\(.+?\))?:\s*(.+)/);
        if (match) {
          const [, type, msg] = match;
          const category = categories[type] ? type : "other";
          categories[category].push(`- ${msg} (\`${short}\`)`);
        } else {
          categories.other.push(`- ${subject} (\`${short}\`)`);
        }
      }

      const labels: Record<string, string> = {
        feat: "Features",
        fix: "Bug Fixes",
        perf: "Performance",
        refactor: "Refactoring",
        docs: "Documentation",
        test: "Testing",
        chore: "Chores",
        other: "Other Changes",
      };

      const date = new Date().toISOString().split("T")[0];
      let changelog = `## [Unreleased] - ${date}\n\n`;

      for (const [key, items] of Object.entries(categories)) {
        if (items.length === 0) continue;
        changelog += `### ${labels[key]}\n\n${items.join("\n")}\n\n`;
      }

      const changelogPath = path.join(root, "CHANGELOG.md");
      if (await fs.pathExists(changelogPath)) {
        const existing = await fs.readFile(changelogPath, "utf8");
        const header = "# Changelog\n\n";
        if (existing.startsWith(header)) {
          await fs.writeFile(changelogPath, header + changelog + existing.slice(header.length), "utf8");
        } else {
          await fs.writeFile(changelogPath, `# Changelog\n\n${changelog}\n${existing}`, "utf8");
        }
      } else {
        await fs.writeFile(changelogPath, `# Changelog\n\n${changelog}`, "utf8");
      }

      log.success(`CHANGELOG.md updated (${lines.length} commits)`);
    });
}
