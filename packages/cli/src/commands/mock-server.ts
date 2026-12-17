import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot } from "../utils/project.js";

const MOCK_SERVER = `import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.MOCK_PORT ?? 4000);
const MOCKS_DIR = path.resolve("mocks");

interface MockRoute {
  method: string;
  path: string;
  status: number;
  delay?: number;
  body: unknown;
}

function loadMocks(): MockRoute[] {
  if (!fs.existsSync(MOCKS_DIR)) return [];
  const files = fs.readdirSync(MOCKS_DIR).filter((f) => f.endsWith(".json"));
  const routes: MockRoute[] = [];
  for (const file of files) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(MOCKS_DIR, file), "utf8"));
      if (Array.isArray(data)) routes.push(...data);
      else routes.push(data);
    } catch (err) {
      console.error(\`Error loading \${file}:\`, err);
    }
  }
  return routes;
}

const mocks = loadMocks();
console.log(\`[mock] Loaded \${mocks.length} mock route(s) from \${MOCKS_DIR}/\`);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", \`http://localhost:\${PORT}\`);
  const method = req.method?.toUpperCase() ?? "GET";

  const match = mocks.find(
    (m) => m.method.toUpperCase() === method && matchPath(m.path, url.pathname)
  );

  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  if (method === "OPTIONS") { res.writeHead(204); res.end(); return; }

  if (!match) {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "No mock found", method, path: url.pathname }));
    return;
  }

  if (match.delay) await new Promise((r) => setTimeout(r, match.delay));

  console.log(\`[mock] \${method} \${url.pathname} -> \${match.status}\`);
  res.writeHead(match.status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(match.body));
});

function matchPath(pattern: string, actual: string): boolean {
  const patternParts = pattern.split("/");
  const actualParts = actual.split("/");
  if (patternParts.length !== actualParts.length) return false;
  return patternParts.every((p, i) => p.startsWith(":") || p === actualParts[i]);
}

server.listen(PORT, () => {
  console.log(\`[mock] Mock API server running at http://localhost:\${PORT}\`);
  console.log("[mock] Add mock routes in mocks/*.json");
});
`;

const SAMPLE_MOCKS = `[
  {
    "method": "GET",
    "path": "/api/health",
    "status": 200,
    "body": { "status": "healthy", "mock": true }
  },
  {
    "method": "GET",
    "path": "/api/users",
    "status": 200,
    "body": [
      { "id": 1, "name": "Alice", "email": "alice@example.com" },
      { "id": 2, "name": "Bob", "email": "bob@example.com" }
    ]
  },
  {
    "method": "POST",
    "path": "/api/users",
    "status": 201,
    "delay": 500,
    "body": { "id": 3, "name": "New User", "email": "new@example.com" }
  },
  {
    "method": "GET",
    "path": "/api/users/:id",
    "status": 200,
    "body": { "id": 1, "name": "Alice", "email": "alice@example.com" }
  }
]
`;

export function registerMockServerCommand(program: Command) {
  program
    .command("mock:server")
    .description("Start a JSON-based mock API server for frontend development")
    .action(async () => {
      const root = findProjectRoot(process.cwd());

      const mocksDir = path.join(root, "mocks");
      if (!(await fs.pathExists(mocksDir))) {
        await fs.ensureDir(mocksDir);
        await fs.writeFile(path.join(mocksDir, "api.json"), SAMPLE_MOCKS, "utf8");
        log.success("Created mocks/api.json with sample routes");
      }

      const serverPath = path.join(root, "mocks", "_server.ts");
      if (!(await fs.pathExists(serverPath))) {
        await fs.writeFile(serverPath, MOCK_SERVER, "utf8");
        log.success("Created mocks/_server.ts");
      }

      const pkgPath = path.join(root, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        if (!pkg.scripts?.["mock"]) {
          pkg.scripts = { ...pkg.scripts, mock: "npx tsx mocks/_server.ts" };
          await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        }
      }

      log.info("Starting mock API server...");
      const { run: execRun } = await import("../utils/exec.js");
      try {
        await execRun("npx", ["tsx", "mocks/_server.ts"], root, { stdio: "inherit" });
      } catch {
        log.warn("Mock server exited.");
      }
    });
}
