import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig } from "../utils/project.js";
import { run } from "../utils/exec.js";

const PLUGIN_TEMPLATE = `{
  "name": "forgejs-plugin-__NAME__",
  "version": "1.0.0",
  "description": "ForgeJS plugin: __NAME__",
  "main": "index.js",
  "forgejs": {
    "type": "plugin",
    "hooks": {
      "afterNew": false,
      "afterMake": false
    }
  }
}
`;

const PLUGIN_INDEX = `/**
 * ForgeJS plugin entry point.
 *
 * Exports:
 *   generators  - additional make:* templates
 *   components  - UI components to register
 *   hooks       - lifecycle hooks (afterNew, afterMake, etc.)
 */
module.exports = {
  name: "__NAME__",

  generators: {
    // "make:widget": {
    //   description: "Create a widget",
    //   generate: (name, projectRoot) => { /* ... */ },
    // },
  },

  components: {
    // "mywidget": {
    //   title: "MyWidget",
    //   description: "A custom widget.",
    //   file: "MyWidget.tsx",
    //   category: "plugins",
    //   source: __dirname + "/components/MyWidget.tsx",
    // },
  },

  hooks: {
    afterNew: async (projectRoot, config) => {
      // runs after forgejs new
    },
    afterMake: async (type, name, projectRoot) => {
      // runs after any forgejs make:* command
    },
  },
};
`;

export function registerPluginCommands(program: Command) {
  program
    .command("plugin:create <name>")
    .description("Scaffold a new ForgeJS plugin package")
    .action(async (name: string) => {
      const dir = path.resolve(process.cwd(), `forgejs-plugin-${name}`);
      if (await fs.pathExists(dir)) {
        log.error(`Directory forgejs-plugin-${name} already exists.`);
        process.exitCode = 1;
        return;
      }

      await fs.ensureDir(dir);
      await fs.writeFile(
        path.join(dir, "package.json"),
        PLUGIN_TEMPLATE.replace(/__NAME__/g, name),
        "utf8"
      );
      await fs.writeFile(
        path.join(dir, "index.js"),
        PLUGIN_INDEX.replace(/__NAME__/g, name),
        "utf8"
      );
      await fs.ensureDir(path.join(dir, "components"));
      await fs.ensureDir(path.join(dir, "generators"));

      log.success(`Created plugin scaffold: forgejs-plugin-${name}/`);
      console.log("  Edit index.js to add generators, components, and hooks.");
      console.log(`  Publish: cd forgejs-plugin-${name} && npm publish`);
    });

  program
    .command("plugin:install <package>")
    .description("Install a ForgeJS plugin from npm")
    .action(async (pkg: string) => {
      const root = findProjectRoot(process.cwd());
      log.info(`Installing plugin: ${pkg}`);
      try {
        await run("npm", ["install", pkg], root);

        const configPath = path.join(root, "forgejs.config.json");
        const config = await fs.readJSON(configPath);
        config.plugins = config.plugins ?? [];
        if (!config.plugins.includes(pkg)) {
          config.plugins.push(pkg);
          await fs.writeJSON(configPath, config, { spaces: 2 });
        }
        log.success(`Plugin ${pkg} installed and registered in forgejs.config.json`);
      } catch (err) {
        log.error(`Failed to install ${pkg}: ${(err as Error).message}`);
        process.exitCode = 1;
      }
    });

  program
    .command("plugin:list")
    .description("List installed ForgeJS plugins")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const configPath = path.join(root, "forgejs.config.json");
      const config = await fs.readJSON(configPath);
      const plugins: string[] = config.plugins ?? [];

      if (plugins.length === 0) {
        log.info("No plugins installed.");
        console.log("  Install one: forgejs plugin:install <package-name>");
        return;
      }

      log.title(`Installed plugins (${plugins.length})`);
      for (const p of plugins) {
        console.log(`  - ${p}`);
      }
    });
}
