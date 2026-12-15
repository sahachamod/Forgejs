import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, webSrcDir } from "../utils/project.js";

const MUI_DEPS: Record<string, string> = {
  "@mui/material": "^9.6.0",
  "@mui/icons-material": "^9.6.0",
  "@emotion/react": "^11.14.0",
  "@emotion/styled": "^11.14.1",
};

const THEME_FILE = `import { createTheme } from "@mui/material/styles";

/**
 * A starting MUI theme that matches the slate/blue palette the Tailwind
 * components use - edit freely, this is yours.
 */
export const theme = createTheme({
  palette: {
    primary: { main: "#0f172a" },
    secondary: { main: "#38bdf8" },
  },
  shape: { borderRadius: 8 },
});
`;

const EXPECTED_MAIN = `import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;

const WIRED_MAIN = `import React from "react";
import ReactDOM from "react-dom/client";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import App from "./App";
import { theme } from "./theme";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
`;

export function registerMuiCommand(program: Command) {
  program
    .command("ui:mui")
    .description(
      "Add Material UI to apps/web - installs @mui/material, wires a ThemeProvider + CssBaseline in main.tsx, so you can use MUI components alongside or instead of the Tailwind ones"
    )
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const webDir = path.join(root, "apps", "web");
      const pkgPath = path.join(webDir, "package.json");
      const pkg = await fs.readJSON(pkgPath);

      if (pkg.dependencies?.["@mui/material"]) {
        log.warn("Material UI is already set up in this project.");
        return;
      }

      pkg.dependencies = { ...pkg.dependencies, ...MUI_DEPS };
      await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
      log.success("Added @mui/material, @mui/icons-material, @emotion/react, @emotion/styled to apps/web/package.json");

      const themePath = path.join(webSrcDir(root), "theme.ts");
      await fs.writeFile(themePath, THEME_FILE, "utf8");
      log.success("Created apps/web/src/theme.ts");

      const mainPath = path.join(webSrcDir(root), "main.tsx");
      const mainContent = await fs.readFile(mainPath, "utf8");
      if (mainContent === EXPECTED_MAIN) {
        await fs.writeFile(mainPath, WIRED_MAIN, "utf8");
        log.success("Wired <ThemeProvider> + <CssBaseline> into apps/web/src/main.tsx");
      } else {
        log.warn("apps/web/src/main.tsx doesn't match the default template (already edited) - wire it up yourself:");
        console.log(WIRED_MAIN);
      }

      console.log("");
      log.info("Run `npm install`, then import MUI components directly, e.g.:");
      console.log('  import Button from "@mui/material/Button";');
    });
}
