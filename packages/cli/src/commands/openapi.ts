import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig, apiDir, apiSrcDir } from "../utils/project.js";

const CLIENT_GENERATOR = `import fs from "fs";

const SPEC_PATH = process.argv[2] ?? "./openapi.json";
const OUTPUT = process.argv[3] ?? "./api-client.ts";

const spec = JSON.parse(fs.readFileSync(SPEC_PATH, "utf8"));
const lines: string[] = [
  '// Auto-generated API client from OpenAPI spec',
  '// Re-generate with: forgejs api:export',
  '',
  'const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";',
  '',
  'async function request<T>(method: string, path: string, body?: unknown): Promise<T> {',
  '  const res = await fetch(\`\${BASE_URL}\${path}\`, {',
  '    method,',
  '    headers: { "Content-Type": "application/json" },',
  '    ...(body ? { body: JSON.stringify(body) } : {}),',
  '  });',
  '  if (!res.ok) throw new Error(\`\${method} \${path}: \${res.status}\`);',
  '  return res.json();',
  '}',
  '',
];

for (const [urlPath, methods] of Object.entries(spec.paths ?? {})) {
  for (const [method, op] of Object.entries(methods as Record<string, { operationId?: string; summary?: string }>)) {
    const name = op.operationId ?? \`\${method}\${urlPath.replace(/[^a-zA-Z0-9]/g, "_")}\`;
    const hasBody = ["post", "put", "patch"].includes(method);
    const params = hasBody ? "body?: unknown" : "";
    const bodyArg = hasBody ? ", body" : "";
    lines.push(\`export function \${name}(\${params}) {\`);
    lines.push(\`  return request("\${method.toUpperCase()}", "\${urlPath}"\${bodyArg});\`);
    lines.push('}');
    lines.push('');
  }
}

fs.writeFileSync(OUTPUT, lines.join("\\n"), "utf8");
console.log("Generated:", OUTPUT);
`;

export function registerOpenApiCommand(program: Command) {
  program
    .command("api:export")
    .description("Export OpenAPI spec from your Fastify routes + generate a TypeScript API client")
    .option("-o, --output <path>", "Output path for the spec", "openapi.json")
    .action(async (opts: { output: string }) => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const apiRoot = apiDir(root);

      log.title(`Exporting OpenAPI spec for ${config.name}`);

      const spec = {
        openapi: "3.0.3",
        info: {
          title: `${config.name} API`,
          version: "1.0.0",
          description: `Auto-generated OpenAPI spec for ${config.name}`,
        },
        servers: [
          { url: "http://localhost:4000", description: "Development" },
        ],
        paths: {} as Record<string, unknown>,
        components: {
          schemas: {},
          securitySchemes: config.auth?.strategy === "jwt"
            ? { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } }
            : {},
        },
      };

      const routesDir = path.join(apiSrcDir(root), "routes");
      if (await fs.pathExists(routesDir)) {
        const files = (await fs.readdir(routesDir)).filter(
          (f) => f.endsWith(".ts") && f !== "index.ts"
        );
        for (const file of files) {
          const resource = file.replace(".ts", "");
          const prefix = `/api/${resource}`;
          spec.paths[prefix] = {
            get: { summary: `List ${resource}`, operationId: `list${resource}`, responses: { "200": { description: "Success" } } },
            post: { summary: `Create ${resource}`, operationId: `create${resource}`, responses: { "201": { description: "Created" } } },
          };
          spec.paths[`${prefix}/{id}`] = {
            get: { summary: `Get ${resource}`, operationId: `get${resource}`, parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { "200": { description: "Success" } } },
            put: { summary: `Update ${resource}`, operationId: `update${resource}`, parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { "200": { description: "Success" } } },
            delete: { summary: `Delete ${resource}`, operationId: `delete${resource}`, parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { "204": { description: "Deleted" } } },
          };
        }
      }

      const specPath = path.join(root, opts.output);
      await fs.writeJSON(specPath, spec, { spaces: 2 });
      log.success(`Exported OpenAPI spec: ${opts.output}`);

      const clientPath = path.join(root, "api-client.ts");
      const generatorPath = path.join(root, "scripts", "generate-api-client.mjs");
      await fs.ensureDir(path.dirname(generatorPath));
      await fs.writeFile(generatorPath, CLIENT_GENERATOR, "utf8");
      log.success("Created scripts/generate-api-client.mjs");

      const clientLines: string[] = [
        "// Auto-generated API client from OpenAPI spec",
        "// Re-generate with: forgejs api:export",
        "",
        'const BASE_URL = import.meta.env?.VITE_API_URL ?? "http://localhost:4000";',
        "",
        "async function request<T>(method: string, path: string, body?: unknown): Promise<T> {",
        "  const res = await fetch(`${BASE_URL}${path}`, {",
        '    method,',
        '    headers: { "Content-Type": "application/json" },',
        '    ...(body ? { body: JSON.stringify(body) } : {}),',
        "  });",
        '  if (!res.ok) throw new Error(`${method} ${path}: ${res.status}`);',
        "  return res.json();",
        "}",
        "",
      ];

      for (const [urlPath, methods] of Object.entries(spec.paths)) {
        for (const [method, op] of Object.entries(methods as Record<string, { operationId?: string }>)) {
          const name = op.operationId ?? `${method}${urlPath.replace(/[^a-zA-Z0-9]/g, "_")}`;
          const hasBody = ["post", "put", "patch"].includes(method);
          const params: string[] = [];
          if (urlPath.includes("{id}")) params.push("id: string");
          if (hasBody) params.push("body?: unknown");
          const resolvedPath = urlPath.includes("{id}") ? urlPath.replace("{id}", "${id}") : urlPath;
          const bodyArg = hasBody ? ", body" : "";
          clientLines.push(`export function ${name}(${params.join(", ")}) {`);
          clientLines.push(`  return request("${method.toUpperCase()}", \`${resolvedPath}\`${bodyArg});`);
          clientLines.push("}");
          clientLines.push("");
        }
      }

      await fs.writeFile(clientPath, clientLines.join("\n"), "utf8");
      log.success(`Generated TypeScript client: api-client.ts`);

      console.log(`\n  Spec:   ${opts.output}`);
      console.log("  Client: api-client.ts");
      console.log("  Move the client into apps/web/src/lib/ and import it.");
    });
}
