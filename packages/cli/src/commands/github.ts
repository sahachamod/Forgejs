import os from "node:os";
import path from "node:path";
import fs from "fs-extra";
import { randomUUID } from "node:crypto";
import { Command } from "commander";
import prompts from "prompts";
import { log } from "../utils/logger.js";
import { runCapture } from "../utils/exec.js";

const DEFAULT_CHECKS = ["api", "web", "security"];

async function ensureGhCli(): Promise<boolean> {
  const version = await runCapture("gh", ["--version"], process.cwd());
  if (version.code !== 0) {
    log.error("GitHub CLI (`gh`) isn't installed or isn't on PATH.");
    log.dim("Install it from https://cli.github.com, then run `gh auth login`.");
    return false;
  }
  const authStatus = await runCapture("gh", ["auth", "status"], process.cwd());
  if (authStatus.code !== 0) {
    log.error("`gh` isn't authenticated.");
    log.dim("Run `gh auth login` first, then re-run this command.");
    return false;
  }
  return true;
}

async function getRepoInfo(cwd: string): Promise<{ nameWithOwner: string; defaultBranch: string } | undefined> {
  const result = await runCapture("gh", ["repo", "view", "--json", "nameWithOwner,defaultBranchRef"], cwd);
  if (result.code !== 0) {
    log.error("Couldn't determine the GitHub repo for this directory.");
    log.dim(result.stderr.trim() || "Make sure you're inside a cloned repo with a GitHub remote.");
    return undefined;
  }
  try {
    const parsed = JSON.parse(result.stdout) as { nameWithOwner: string; defaultBranchRef: { name: string } };
    return { nameWithOwner: parsed.nameWithOwner, defaultBranch: parsed.defaultBranchRef.name };
  } catch {
    log.error("Couldn't parse `gh repo view` output.");
    return undefined;
  }
}

export function registerGithubCommands(program: Command) {
  program
    .command("gh:protect")
    .description(
      "Set up GitHub branch protection on the default branch - require CI/CodeQL/security checks and a reviewed PR before anything can merge, and block force-pushes/deletions"
    )
    .option("--branch <name>", "Branch to protect (defaults to the repo's default branch)")
    .option("--checks <names...>", `Required status check names (defaults to: ${DEFAULT_CHECKS.join(", ")})`)
    .option("--reviews <count>", "Required approving reviews before merge", "1")
    .option("--dry-run", "Print what would be configured without changing anything")
    .option("-y, --yes", "Skip the confirmation prompt")
    .action(async (opts: { branch?: string; checks?: string[]; reviews: string; dryRun?: boolean; yes?: boolean }) => {
      if (!(await ensureGhCli())) {
        process.exitCode = 1;
        return;
      }

      const repo = await getRepoInfo(process.cwd());
      if (!repo) {
        process.exitCode = 1;
        return;
      }

      const branch = opts.branch ?? repo.defaultBranch;
      if (!/^[A-Za-z0-9._\/-]+$/.test(branch)) {
        log.error(`Invalid branch name "${branch}" - only alphanumeric, ".", "_", "/" and "-" are allowed.`);
        process.exitCode = 1;
        return;
      }
      const checks = opts.checks && opts.checks.length > 0 ? opts.checks : DEFAULT_CHECKS;
      const reviewCount = Number(opts.reviews) || 1;

      const body = {
        required_status_checks: {
          strict: true,
          checks: checks.map((context) => ({ context })),
        },
        enforce_admins: true,
        required_pull_request_reviews: {
          required_approving_review_count: reviewCount,
          dismiss_stale_reviews: true,
        },
        required_conversation_resolution: true,
        restrictions: null,
        allow_force_pushes: false,
        allow_deletions: false,
      };

      log.title(`Branch protection: ${repo.nameWithOwner}@${branch}`);
      console.log(`Required checks:    ${checks.join(", ")}`);
      console.log(`Required reviews:   ${reviewCount}`);
      console.log(`Force-push/delete:  blocked`);
      console.log(`Conversation threads: must be resolved before merge`);
      console.log("");
      log.dim(
        "Note: required check names must exactly match what GitHub Actions reports on a completed run. The defaults " +
          "above are this project's own ci.yml job ids. CodeQL isn't included by default since its exact reported " +
          "name can vary - add it with --checks once you've seen it report on a real PR, or from the GitHub UI " +
          "(Settings -> Branches -> this rule)."
      );

      if (opts.dryRun) {
        log.info("Dry run - nothing was changed. Remove --dry-run to apply this.");
        return;
      }

      if (!opts.yes) {
        const answer = await prompts({
          type: "confirm",
          name: "proceed",
          message: `Apply this protection to ${repo.nameWithOwner}@${branch} now?`,
          initial: false,
        });
        if (!answer.proceed) {
          log.warn("Cancelled - nothing was changed.");
          return;
        }
      }

      const tmpFile = path.join(os.tmpdir(), `forgejs-branch-protection-${randomUUID()}.json`);
      await fs.writeJSON(tmpFile, body);
      try {
        const result = await runCapture(
          "gh",
          ["api", "-X", "PUT", `repos/${repo.nameWithOwner}/branches/${branch}/protection`, "--input", tmpFile],
          process.cwd()
        );
        if (result.code !== 0) {
          log.error("GitHub rejected the request:");
          console.error(result.stderr.trim() || result.stdout.trim());
          log.dim(`You can also set this up by hand at https://github.com/${repo.nameWithOwner}/settings/branches`);
          process.exitCode = 1;
          return;
        }
        log.success(`Branch protection applied to ${repo.nameWithOwner}@${branch}.`);
      } finally {
        await fs.remove(tmpFile);
      }
    });
}
