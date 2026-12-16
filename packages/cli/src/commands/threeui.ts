import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import chalk from "chalk";
import { log } from "../utils/logger.js";
import { packageRoot } from "../utils/paths.js";
import { findProjectRoot, webSrcDir } from "../utils/project.js";
import { run } from "../utils/exec.js";

export function registerThreeUiCommand(program: Command) {
  program
    .command("ui:3d")
    .description("Install 103 interactive ThreeUI 3D components (Three.js backgrounds, buttons, effects, scenes)")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const webDir = path.join(root, "apps", "web");

      if (!(await fs.pathExists(webDir))) {
        log.error("No apps/web directory found. This project may have been scaffolded with --api-only.");
        process.exit(1);
      }

      const pagesDir = path.join(webSrcDir(root), "pages");
      const pageDest = path.join(pagesDir, "ThreeUI.tsx");

      if (await fs.pathExists(pageDest)) {
        log.warn("ThreeUI is already installed (apps/web/src/pages/ThreeUI.tsx exists).");
        return;
      }

      log.title("Installing ThreeUI 3D components...");

      // 1. Install npm dependencies
      log.info("Adding @designcodeio/threeui and three to apps/web...");
      const webPkgPath = path.join(webDir, "package.json");
      const webPkg = await fs.readJSON(webPkgPath);
      webPkg.dependencies = webPkg.dependencies || {};
      webPkg.devDependencies = webPkg.devDependencies || {};
      webPkg.dependencies["@designcodeio/threeui"] = "^1.2.0";
      webPkg.dependencies["three"] = "^0.165.0";
      webPkg.devDependencies["@types/three"] = "^0.165.0";
      await fs.writeJSON(webPkgPath, webPkg, { spaces: 2 });
      log.success("Updated apps/web/package.json with ThreeUI dependencies");

      // 2. Copy the ThreeUI gallery page
      const templateSrc = path.join(packageRoot, "templates", "threeui", "ThreeUI.tsx");
      await fs.ensureDir(pagesDir);
      let pageContent = await fs.readFile(templateSrc, "utf8");
      // Replace placeholder with project name if present
      const configPath = path.join(root, "forgejs.config.json");
      if (await fs.pathExists(configPath)) {
        const config = await fs.readJSON(configPath);
        pageContent = pageContent.replace(/__APP_NAME__/g, config.name || "my-app");
      }
      await fs.writeFile(pageDest, pageContent, "utf8");
      log.success("Created apps/web/src/pages/ThreeUI.tsx (3D gallery page)");

      // 3. Add ThreeUI style import to main.tsx
      const mainPath = path.join(webSrcDir(root), "main.tsx");
      if (await fs.pathExists(mainPath)) {
        let mainContent = await fs.readFile(mainPath, "utf8");
        if (!mainContent.includes("@designcodeio/threeui/style.css")) {
          mainContent = mainContent.replace(
            'import "./index.css";',
            'import "./index.css";\nimport "@designcodeio/threeui/style.css";'
          );
          await fs.writeFile(mainPath, mainContent, "utf8");
          log.success("Added ThreeUI styles to main.tsx");
        }
      }

      // 4. Add /3d route to App.tsx
      const appPath = path.join(webSrcDir(root), "App.tsx");
      if (await fs.pathExists(appPath)) {
        let appContent = await fs.readFile(appPath, "utf8");
        if (!appContent.includes("ThreeUI")) {
          appContent = appContent.replace(
            "// forgejs:page-imports",
            'import ThreeUI from "./pages/ThreeUI";\n// forgejs:page-imports'
          );
          appContent = appContent.replace(
            "{/* forgejs:routes */}",
            '<Route path="/3d" element={<ThreeUI />} />\n        {/* forgejs:routes */}'
          );
          await fs.writeFile(appPath, appContent, "utf8");
          log.success("Added /3d route to App.tsx");
        }
      }

      // 5. Run npm install
      log.info("Running npm install...");
      try {
        await run("npm", ["install"], { cwd: root });
        log.success("Dependencies installed");
      } catch {
        log.warn("npm install failed — run it manually from your project root.");
      }

      console.log("");
      log.success(chalk.bold("ThreeUI installed! 103 3D components are ready."));
      console.log("");
      console.log(`  ${chalk.cyan("Gallery page:")}  http://localhost:5173/3d`);
      console.log(`  ${chalk.cyan("Usage:")}         import { ComponentName } from "@designcodeio/threeui/components/ComponentName"`);
      console.log("");
      console.log(`  Run ${chalk.green("forgejs dev")} and visit ${chalk.underline("/3d")} to browse all components.`);
    });
}
