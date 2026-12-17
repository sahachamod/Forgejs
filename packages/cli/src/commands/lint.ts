import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot } from "../utils/project.js";

const ESLINT_CONFIG = `import js from "@eslint/js";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";

export default [
  js.configs.recommended,
  {
    files: ["**/*.ts", "**/*.tsx"],
    plugins: {
      "@typescript-eslint": tsPlugin,
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
    },
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/no-explicit-any": "warn",
      "react/react-in-jsx-scope": "off",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
    settings: {
      react: { version: "detect" },
    },
  },
  {
    ignores: ["**/dist/**", "**/node_modules/**", "**/*.cjs"],
  },
];
`;

const PRETTIER_CONFIG = `{
  "semi": true,
  "singleQuote": false,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 100,
  "bracketSpacing": true,
  "arrowParens": "always",
  "endOfLine": "lf"
}
`;

const VSCODE_SETTINGS = `{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "[typescript]": { "editor.defaultFormatter": "esbenp.prettier-vscode" },
  "[typescriptreact]": { "editor.defaultFormatter": "esbenp.prettier-vscode" }
}
`;

export function registerLintCommand(program: Command) {
  program
    .command("lint:init")
    .description("Set up ESLint + Prettier with ForgeJS conventions")
    .action(async () => {
      const root = findProjectRoot(process.cwd());

      const eslintPath = path.join(root, "eslint.config.js");
      if (await fs.pathExists(eslintPath)) {
        log.warn("ESLint already configured (eslint.config.js exists).");
        return;
      }

      await fs.writeFile(eslintPath, ESLINT_CONFIG, "utf8");
      log.success("Created eslint.config.js (flat config)");

      const prettierPath = path.join(root, ".prettierrc");
      if (!(await fs.pathExists(prettierPath))) {
        await fs.writeFile(prettierPath, PRETTIER_CONFIG, "utf8");
        log.success("Created .prettierrc");
      }

      const vscodeDir = path.join(root, ".vscode");
      const vscodePath = path.join(vscodeDir, "settings.json");
      if (!(await fs.pathExists(vscodePath))) {
        await fs.ensureDir(vscodeDir);
        await fs.writeFile(vscodePath, VSCODE_SETTINGS, "utf8");
        log.success("Created .vscode/settings.json (format-on-save)");
      }

      const pkgPath = path.join(root, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.devDependencies = {
          ...pkg.devDependencies,
          eslint: "^9.0.0",
          "@eslint/js": "^9.0.0",
          "@typescript-eslint/eslint-plugin": "^8.0.0",
          "@typescript-eslint/parser": "^8.0.0",
          "eslint-plugin-react": "^7.37.0",
          "eslint-plugin-react-hooks": "^5.0.0",
          prettier: "^3.4.0",
        };
        pkg.scripts = {
          ...pkg.scripts,
          lint: "eslint .",
          "lint:fix": "eslint . --fix",
          format: "prettier --write .",
        };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added ESLint + Prettier to package.json");
      }

      log.title("Linting initialized!");
      console.log("  ESLint:    eslint.config.js (flat config, TS + React)");
      console.log("  Prettier:  .prettierrc");
      console.log("  VS Code:   .vscode/settings.json (format on save)");
      console.log("");
      console.log("  Next steps:");
      console.log("  1. npm install");
      console.log("  2. npm run lint        (check)");
      console.log("  3. npm run lint:fix    (auto-fix)");
      console.log("  4. npm run format      (prettify)");
    });
}
