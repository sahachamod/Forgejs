import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, webSrcDir } from "../utils/project.js";
import { run } from "../utils/exec.js";

const MAIN_CONFIG = `import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    "@storybook/addon-interactions",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
};

export default config;
`;

const PREVIEW_CONFIG = `import type { Preview } from "@storybook/react";
import "../src/index.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
`;

const SAMPLE_STORY = `import type { Meta, StoryObj } from "@storybook/react";

function SampleButton({ label, variant = "primary" }: { label: string; variant?: "primary" | "secondary" }) {
  const base = "rounded-lg px-4 py-2 text-sm font-medium transition-colors";
  const styles = variant === "primary"
    ? "bg-blue-600 text-white hover:bg-blue-700"
    : "border border-gray-300 text-gray-700 hover:bg-gray-50";
  return <button className={\`\${base} \${styles}\`}>{label}</button>;
}

const meta: Meta<typeof SampleButton> = {
  title: "UI/SampleButton",
  component: SampleButton,
  argTypes: {
    variant: { control: "select", options: ["primary", "secondary"] },
  },
};

export default meta;
type Story = StoryObj<typeof SampleButton>;

export const Primary: Story = { args: { label: "Click me", variant: "primary" } };
export const Secondary: Story = { args: { label: "Cancel", variant: "secondary" } };
`;

export function registerStorybookCommand(program: Command) {
  program
    .command("storybook:init")
    .description("Set up Storybook for component development in apps/web")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const webDir = path.join(root, "apps", "web");

      if (!(await fs.pathExists(webDir))) {
        log.error("No apps/web directory found. Storybook requires a web app.");
        process.exitCode = 1;
        return;
      }

      const sbDir = path.join(webDir, ".storybook");
      if (await fs.pathExists(sbDir)) {
        log.warn("Storybook already initialized (.storybook/ exists).");
        return;
      }

      await fs.ensureDir(sbDir);
      await fs.writeFile(path.join(sbDir, "main.ts"), MAIN_CONFIG, "utf8");
      log.success("Created apps/web/.storybook/main.ts");

      await fs.writeFile(path.join(sbDir, "preview.ts"), PREVIEW_CONFIG, "utf8");
      log.success("Created apps/web/.storybook/preview.ts");

      const storiesDir = path.join(webDir, "src", "stories");
      await fs.ensureDir(storiesDir);
      await fs.writeFile(path.join(storiesDir, "SampleButton.stories.tsx"), SAMPLE_STORY, "utf8");
      log.success("Created apps/web/src/stories/SampleButton.stories.tsx");

      const pkgPath = path.join(webDir, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.devDependencies = {
          ...pkg.devDependencies,
          "@storybook/react": "^8.0.0",
          "@storybook/react-vite": "^8.0.0",
          "@storybook/addon-essentials": "^8.0.0",
          "@storybook/addon-interactions": "^8.0.0",
          storybook: "^8.0.0",
        };
        pkg.scripts = {
          ...pkg.scripts,
          storybook: "storybook dev -p 6006",
          "build-storybook": "storybook build",
        };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added Storybook dependencies and scripts");
      }

      log.title("Storybook initialized!");
      console.log("  Config:   apps/web/.storybook/");
      console.log("  Stories:  apps/web/src/stories/");
      console.log("");
      console.log("  Next steps:");
      console.log("  1. npm install");
      console.log("  2. npm run storybook --workspace=apps/web");
      console.log("     (opens at http://localhost:6006)");
      console.log("");
      console.log("  Add stories for your components:");
      console.log("    apps/web/src/components/ui/Button.stories.tsx");
    });
}
