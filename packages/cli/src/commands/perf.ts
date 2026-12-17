import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot } from "../utils/project.js";
import { run, runCapture } from "../utils/exec.js";

export function registerPerfCommand(program: Command) {
  program
    .command("perf:analyze")
    .description("Analyze bundle size and show build stats")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const webDir = path.join(root, "apps", "web");

      if (!(await fs.pathExists(webDir))) {
        log.error("No apps/web directory found.");
        process.exitCode = 1;
        return;
      }

      log.info("Building web app for analysis...");

      try {
        await run("npm", ["run", "build"], webDir);
      } catch {
        log.error("Build failed. Fix build errors first.");
        process.exitCode = 1;
        return;
      }

      const distDir = path.join(webDir, "dist");
      if (!(await fs.pathExists(distDir))) {
        log.error("No dist directory after build.");
        process.exitCode = 1;
        return;
      }

      // Analyze bundle
      const files: { name: string; size: number; gzip: number }[] = [];

      async function walkDir(dir: string) {
        const entries = await fs.readdir(dir, { withFileTypes: true });
        for (const entry of entries) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            await walkDir(full);
          } else {
            const stat = await fs.stat(full);
            const relPath = path.relative(distDir, full);
            files.push({ name: relPath, size: stat.size, gzip: Math.round(stat.size * 0.3) });
          }
        }
      }

      await walkDir(distDir);

      const jsFiles = files.filter((f) => f.name.endsWith(".js"));
      const cssFiles = files.filter((f) => f.name.endsWith(".css"));
      const imgFiles = files.filter((f) => /\.(png|jpg|jpeg|gif|svg|webp|ico)$/.test(f.name));
      const totalSize = files.reduce((s, f) => s + f.size, 0);
      const jsSize = jsFiles.reduce((s, f) => s + f.size, 0);
      const cssSize = cssFiles.reduce((s, f) => s + f.size, 0);

      const fmt = (bytes: number) => {
        if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
        return `${(bytes / 1024).toFixed(1)} KB`;
      };

      log.title("Bundle Analysis");
      console.log(`\n  Total build: ${fmt(totalSize)} (${files.length} files)`);
      console.log(`  JavaScript:  ${fmt(jsSize)} (${jsFiles.length} files)`);
      console.log(`  CSS:         ${fmt(cssSize)} (${cssFiles.length} files)`);
      console.log(`  Images:      ${fmt(imgFiles.reduce((s, f) => s + f.size, 0))} (${imgFiles.length} files)`);

      // Largest files
      const sorted = [...files].sort((a, b) => b.size - a.size);
      console.log("\n  Largest files:");
      for (const f of sorted.slice(0, 10)) {
        const bar = "█".repeat(Math.min(40, Math.round(f.size / (sorted[0].size / 40))));
        console.log(`    ${fmt(f.size).padStart(10)} ${bar} ${f.name}`);
      }

      // Recommendations
      console.log("\n  Recommendations:");
      if (jsSize > 500 * 1024) {
        console.log("    ! JS bundle over 500 KB — consider code splitting");
      }
      if (cssSize > 100 * 1024) {
        console.log("    ! CSS over 100 KB — check for unused styles (PurgeCSS)");
      }
      const largeImages = imgFiles.filter((f) => f.size > 200 * 1024);
      if (largeImages.length) {
        console.log(`    ! ${largeImages.length} images over 200 KB — optimize or use WebP`);
      }
      if (jsSize < 300 * 1024 && cssSize < 50 * 1024) {
        log.success("Bundle looks healthy!");
      }
    });
}
