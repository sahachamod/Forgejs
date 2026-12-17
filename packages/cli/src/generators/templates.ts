import { toCamelCase, toKebabCase, toPascalCase, toSnakeCase, toTableName } from "../utils/strings.js";
import { isSqlDriver, type DbDriver } from "../utils/database.js";

export function controllerTemplate(rawName: string): { fileName: string; content: string } {
  const name = toPascalCase(rawName).replace(/Controller$/, "");
  const className = `${name}Controller`;
  const resource = toKebabCase(name);

  const content = `import type { FastifyRequest, FastifyReply } from "fastify";

type IdParams = { id: string };

export class ${className} {
  // GET /${resource}
  async index(request: FastifyRequest, reply: FastifyReply) {
    return reply.send({ data: [] });
  }

  // GET /${resource}/:id
  async show(request: FastifyRequest<{ Params: IdParams }>, reply: FastifyReply) {
    const { id } = request.params;
    return reply.send({ data: { id } });
  }

  // POST /${resource}
  async store(request: FastifyRequest, reply: FastifyReply) {
    return reply.code(201).send({ data: request.body });
  }

  // PUT /${resource}/:id
  async update(request: FastifyRequest<{ Params: IdParams }>, reply: FastifyReply) {
    const { id } = request.params;
    return reply.send({ data: { id, ...(request.body as object) } });
  }

  // DELETE /${resource}/:id
  async destroy(request: FastifyRequest<{ Params: IdParams }>, reply: FastifyReply) {
    return reply.code(204).send();
  }
}

export default new ${className}();
`;

  return { fileName: `${className}.ts`, content };
}

export function middlewareTemplate(rawName: string): { fileName: string; content: string } {
  const name = toPascalCase(rawName).replace(/Middleware$/, "");
  const fnName = `${toCamelCase(name)}Middleware`;

  const content = `import type { FastifyRequest, FastifyReply } from "fastify";

/**
 * Register in a route file:
 *   fastify.addHook("preHandler", ${fnName});
 * or scope it to one route:
 *   fastify.get("/path", { preHandler: ${fnName} }, handler);
 */
export async function ${fnName}(request: FastifyRequest, reply: FastifyReply) {
  // TODO: implement ${name} logic
}
`;

  return { fileName: `${toPascalCase(name)}Middleware.ts`, content };
}

export function jobTemplate(
  rawName: string
): { fileName: string; content: string; importSnippet: string; registerSnippet: string } {
  const name = toPascalCase(rawName).replace(/Job$/, "");
  const className = `${name}Job`;

  const content = `import type { Job } from "./Job.js";

interface ${name}Payload {
  // TODO: shape this job's input
}

/**
 * Registered in ./index.ts as "${className}" - dispatch with:
 *   fastify.queue.dispatch("${className}", payload);
 * Backed by BullMQ + Redis - durable, retried with backoff on failure, and
 * safe to run from multiple API instances or a dedicated worker process.
 */
export class ${className} implements Job<${name}Payload> {
  async handle(payload: ${name}Payload) {
    // TODO: implement ${name} job logic
  }
}
`;

  const importSnippet = `import { ${className} } from "./${className}.js";`;
  const registerSnippet = `  ${className}: new ${className}(),`;

  return { fileName: `${className}.ts`, content, importSnippet, registerSnippet };
}

export function eventTemplate(rawName: string): { fileName: string; content: string; className: string } {
  const name = toPascalCase(rawName);

  const content = `import type { AppEvent } from "./Event.js";

export class ${name} implements AppEvent {
  static readonly eventName = "${name}";
  readonly name = ${name}.eventName;

  constructor(
    // TODO: shape this event's payload, e.g.
    // public readonly user: { id: string; email: string }
  ) {}
}
`;

  return { fileName: `${name}.ts`, content, className: name };
}

export function listenerTemplate(
  rawName: string,
  eventClassName: string
): { fileName: string; content: string; importSnippet: string; registerSnippet: string } {
  const name = `${toPascalCase(rawName).replace(/Listener$/, "")}Listener`;

  const content = `import type { Listener } from "./Listener.js";
import type { ${eventClassName} } from "../Events/${eventClassName}.js";

export class ${name} implements Listener<${eventClassName}> {
  async handle(event: ${eventClassName}) {
    // TODO: implement ${name} logic
  }
}
`;

  const importSnippet = `import { ${eventClassName} } from "../Events/${eventClassName}.js";\nimport { ${name} } from "./${name}.js";`;
  const registerSnippet = `  fastify.events.on(${eventClassName}.eventName, (event: ${eventClassName}) => new ${name}().handle(event));`;

  return { fileName: `${name}.ts`, content, importSnippet, registerSnippet };
}

export function policyTemplate(rawName: string): { fileName: string; content: string } {
  const name = `${toPascalCase(rawName).replace(/Policy$/, "")}Policy`;

  const content = `import type { AuthUser } from "../../types/contracts.js";

/**
 * Plain static methods - call \`${name}.someRule(actor, target)\` and pass the
 * result to \`authorize()\` from Services/Gate.ts, which throws a 403 if it's false.
 */
export class ${name} {
  static view(actor: AuthUser, target: AuthUser): boolean {
    return actor.id === target.id;
  }
}
`;

  return { fileName: `${name}.ts`, content };
}

export function requestTemplate(rawName: string): { fileName: string; content: string } {
  const name = toPascalCase(rawName).replace(/Request$/, "");
  const constName = `${name}Request`;

  const content = `/**
 * Fastify route schema - attach it to a route and the body is validated
 * before your handler runs, and it shows up in the generated OpenAPI docs:
 *
 *   import { ${constName} } from "../app/Http/Requests/${constName}.js";
 *   fastify.post("/path", { schema: ${constName} }, handler);
 */
export const ${constName} = {
  body: {
    type: "object",
    required: [],
    properties: {
      // name: { type: "string" },
    },
  },
} as const;
`;

  return { fileName: `${constName}.ts`, content };
}

export function modelTemplate(rawName: string, driver: DbDriver = "none"): { fileName: string; content: string } {
  const name = toPascalCase(rawName);
  const table = toTableName(name);

  if (isSqlDriver(driver)) {
    const content = `import { db } from "../../config/database.js";
import { Model } from "./Model.js";

export interface ${name}Attributes {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  [key: string]: unknown;
}

/**
 * SQL model backed by Knex. Columns come from the "${table}" table -
 * create it with \`forgejs make:migration create_${table}_table\`.
 *
 * Relations come from the base Model class - e.g. if some other model
 * (say Post) has a "${toCamelCase(name)}Id" column pointing back here:
 *   static posts(id: number) {
 *     return ${name}.hasMany(Post, "${toCamelCase(name)}Id", id);
 *   }
 */
export class ${name} extends Model {
  static table = "${table}";

  static query() {
    return db<${name}Attributes>(${name}.table);
  }

  static all(): Promise<${name}Attributes[]> {
    return ${name}.query().select("*");
  }

  static find(id: number): Promise<${name}Attributes | undefined> {
    return ${name}.query().where({ id }).first();
  }

  static async create(attributes: Partial<${name}Attributes>): Promise<${name}Attributes> {
    const [row] = await ${name}.query().insert(attributes).returning("*");
    return row;
  }

  static async update(id: number, attributes: Partial<${name}Attributes>): Promise<${name}Attributes | undefined> {
    const [row] = await ${name}.query().where({ id }).update(attributes).returning("*");
    return row;
  }

  static destroy(id: number): Promise<number> {
    return ${name}.query().where({ id }).del();
  }
}
`;
    return { fileName: `${name}.ts`, content };
  }

  if (driver === "mongodb") {
    const content = `import { mongoose } from "../../config/database.js";

export interface ${name}Attributes {
  // TODO: define your fields here, e.g.
  // title: string;
}

const ${toCamelCase(name)}Schema = new mongoose.Schema<${name}Attributes>(
  {
    // title: { type: String, required: true },
  },
  { timestamps: true }
);

export const ${name} =
  (mongoose.models.${name} as mongoose.Model<${name}Attributes>) ??
  mongoose.model<${name}Attributes>("${name}", ${toCamelCase(name)}Schema);

export default ${name};
`;
    return { fileName: `${name}.ts`, content };
  }

  const content = `export interface ${name}Attributes {
  id: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * No database driver is configured for this project yet.
 * Re-run \`forgejs new\` with --db <postgres|mysql|sqlite|mongodb>, or
 * wire up config/database.ts yourself and flesh this model out.
 */
export class ${name} {
  static table = "${table}";

  static async all(): Promise<${name}Attributes[]> {
    return [];
  }

  static async find(id: number): Promise<${name}Attributes | null> {
    return null;
  }

  static async create(attributes: Partial<${name}Attributes>): Promise<${name}Attributes> {
    throw new Error("${name}.create() is not implemented yet");
  }

  static async update(id: number, attributes: Partial<${name}Attributes>): Promise<${name}Attributes | null> {
    return null;
  }

  static async delete(id: number): Promise<boolean> {
    return false;
  }
}
`;

  return { fileName: `${name}.ts`, content };
}

export function serviceTemplate(rawName: string): { fileName: string; content: string } {
  const name = toPascalCase(rawName).replace(/Service$/, "");
  const className = `${name}Service`;

  const content = `export class ${className} {
  // TODO: implement ${name} business logic
}

export default new ${className}();
`;

  return { fileName: `${className}.ts`, content };
}

export function migrationTemplate(rawName: string): { fileName: string; content: string } {
  const table = toTableName(rawName);
  const slug = toKebabCase(rawName).replace(/_/g, "-");
  const timestamp = new Date()
    .toISOString()
    .replace(/[-:T]/g, "")
    .slice(0, 14);

  const content = `/**
 * Knex migration (SQL drivers only: postgres, mysql, sqlite).
 * Run with: forgejs db:migrate
 */

/** @param {import("knex").Knex} knex */
exports.up = function up(knex) {
  return knex.schema.createTable("${table}", (table) => {
    table.increments("id").primary();
    // TODO: add your columns here
    table.timestamps(true, true);
  });
};

/** @param {import("knex").Knex} knex */
exports.down = function down(knex) {
  return knex.schema.dropTableIfExists("${table}");
};
`;

  return { fileName: `${timestamp}_${slug}.cjs`, content };
}

export function seederTemplate(rawName: string): { fileName: string; content: string } {
  const name = toPascalCase(rawName).replace(/Seeder$/, "");
  const className = `${name}Seeder`;

  const content = `/**
 * Run with: forgejs db:seed ${toKebabCase(name)}
 * (or \`forgejs db:seed\` to run every seeder)
 */
export async function run() {
  // TODO: insert seed data here, using the \`db\` (Knex) or \`mongoose\`
  // export from ../../config/database.js depending on your driver.
}

export default { run };
`;

  return { fileName: `${className}.ts`, content };
}

export function routeTemplate(
  rawName: string,
  controllerName?: string
): { fileName: string; content: string; registerSnippet: string; importSnippet: string } {
  const resource = toKebabCase(rawName);
  const varName = toCamelCase(resource);
  const ctrl = controllerName ? toPascalCase(controllerName).replace(/Controller$/, "") : toPascalCase(rawName);
  const ctrlClass = `${ctrl}Controller`;
  const ctrlVar = toCamelCase(ctrlClass);

  const content = `import type { FastifyInstance } from "fastify";
import ${ctrlVar} from "../app/Http/Controllers/Api/V1/${ctrlClass}.js";

export default async function ${varName}Routes(fastify: FastifyInstance) {
  fastify.get("/${resource}", ${ctrlVar}.index.bind(${ctrlVar}));
  fastify.get("/${resource}/:id", ${ctrlVar}.show.bind(${ctrlVar}));
  fastify.post("/${resource}", ${ctrlVar}.store.bind(${ctrlVar}));
  fastify.put("/${resource}/:id", ${ctrlVar}.update.bind(${ctrlVar}));
  fastify.delete("/${resource}/:id", ${ctrlVar}.destroy.bind(${ctrlVar}));
}
`;

  const importSnippet = `import ${varName}Routes from "./${resource}.js";`;
  const registerSnippet = `  await fastify.register(${varName}Routes, { prefix: "/api" });`;

  return { fileName: `${resource}.ts`, content, registerSnippet, importSnippet };
}

export function mailTemplate(rawName: string): { fileName: string; content: string } {
  const name = toPascalCase(rawName).replace(/Mail$/, "");
  const className = `${name}Mail`;

  const content = `import type { MailMessage } from "./Mail.js";

export class ${className} implements MailMessage {
  subject = "${name} notification";

  constructor(public readonly data: Record<string, unknown> = {}) {}

  html(): string {
    return \`
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>\${this.subject}</h1>
        <p>Hello,</p>
        <p>This is the ${name} email template. Customize it in this file.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
        <p style="color: #6b7280; font-size: 12px;">
          Sent by \${process.env.APP_NAME ?? "ForgeJS App"}
        </p>
      </div>
    \`;
  }

  text(): string {
    return \`\${this.subject}\\n\\nHello,\\n\\nThis is the ${name} email template.\`;
  }
}
`;

  return { fileName: `${className}.ts`, content };
}

export function notificationTemplate(rawName: string): {
  fileName: string;
  content: string;
  importSnippet: string;
  registerSnippet: string;
} {
  const name = toPascalCase(rawName).replace(/Notification$/, "");
  const className = `${name}Notification`;

  const content = `import type { Notification, NotificationChannel } from "./Notification.js";

interface ${name}Data {
  // shape this notification's payload
  userId: string;
  message: string;
}

export class ${className} implements Notification<${name}Data> {
  channels: NotificationChannel[] = ["database", "mail"];

  constructor(public readonly data: ${name}Data) {}

  toMail() {
    return {
      subject: "${name} notification",
      html: \`<p>\${this.data.message}</p>\`,
    };
  }

  toDatabase() {
    return {
      type: "${toSnakeCase(name)}",
      userId: this.data.userId,
      data: { message: this.data.message },
      readAt: null,
    };
  }
}
`;

  const importSnippet = `import { ${className} } from "./${className}.js";`;
  const registerSnippet = `  ${className}: new ${className}({ userId: "", message: "" }),`;

  return { fileName: `${className}.ts`, content, importSnippet, registerSnippet };
}

export function channelTemplate(rawName: string): { fileName: string; content: string } {
  const name = toPascalCase(rawName).replace(/Channel$/, "");
  const className = `${name}Channel`;
  const event = toKebabCase(name);

  const content = `import type { FastifyInstance } from "fastify";
import type { WebSocket } from "ws";

interface ${name}Payload {
  // shape data sent over this channel
  message: string;
  userId?: string;
}

export class ${className} {
  static path = "/ws/${event}";

  static register(fastify: FastifyInstance) {
    fastify.get(${className}.path, { websocket: true }, (socket: WebSocket, request) => {
      socket.on("message", (raw: Buffer) => {
        try {
          const payload: ${name}Payload = JSON.parse(raw.toString());
          // broadcast to all clients in this channel
          for (const client of fastify.websocketServer.clients) {
            if (client.readyState === 1) {
              client.send(JSON.stringify({
                channel: "${event}",
                ...payload,
                timestamp: new Date().toISOString(),
              }));
            }
          }
        } catch {
          socket.send(JSON.stringify({ error: "Invalid message format" }));
        }
      });

      socket.send(JSON.stringify({ channel: "${event}", status: "connected" }));
    });
  }
}
`;

  return { fileName: `${className}.ts`, content };
}

export function scheduleTemplate(rawName: string): {
  fileName: string;
  content: string;
  importSnippet: string;
  registerSnippet: string;
} {
  const name = toPascalCase(rawName).replace(/Schedule$/, "");
  const className = `${name}Schedule`;

  const content = `import type { ScheduledTask } from "./Scheduler.js";

export class ${className} implements ScheduledTask {
  name = "${className}";
  cron = "0 * * * *"; // every hour — adjust as needed

  async handle() {
    console.log(\`[${className}] Running at \${new Date().toISOString()}\`);
    // implement your scheduled logic here
  }
}
`;

  const importSnippet = `import { ${className} } from "./${className}.js";`;
  const registerSnippet = `  new ${className}(),`;

  return { fileName: `${className}.ts`, content, importSnippet, registerSnippet };
}

export function testTemplate(rawName: string): { fileName: string; content: string } {
  const name = toPascalCase(rawName);
  const resource = toKebabCase(name);

  const content = `import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../../src/app.js";

/**
 * QA test-case checklist for /api/${resource} - tick these off, or delete what
 * doesn't apply. Each has a runnable stub below; fill in the TODOs with this
 * resource's real request/response shape.
 *
 *  [ ] Happy path: list, fetch one, create, update, delete all succeed
 *  [ ] Validation: creating/updating with bad input returns 400 with a clear message
 *  [ ] Not found: fetching/updating/deleting an id that doesn't exist returns 404
 *  [ ] Authorization: anonymous/unauthorized access is rejected (401/403) if this
 *      resource should require it - delete this block if it's public
 *  [ ] Side effects: whatever this resource is supposed to trigger (an email, an
 *      event, a job, an audit log entry) actually happens on create/update/delete
 */
describe("/api/${resource}", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("happy path", () => {
    it("lists ${resource}", async () => {
      const response = await app.inject({ method: "GET", url: "/api/${resource}" });
      expect(response.statusCode).toBe(200);
      // TODO: assert on response.json()'s actual shape
    });

    it("creates a ${toCamelCase(name)}", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/${resource}",
        payload: {
          // TODO: a valid payload for this resource
        },
      });
      expect(response.statusCode).toBe(201);
    });

    it("fetches a single ${toCamelCase(name)} by id", async () => {
      // TODO: create one first (or seed it), then:
      // const response = await app.inject({ method: "GET", url: \`/api/${resource}/\${id}\` });
      // expect(response.statusCode).toBe(200);
    });

    it("updates a ${toCamelCase(name)}", async () => {
      // TODO: const response = await app.inject({ method: "PUT", url: \`/api/${resource}/\${id}\`, payload: { ... } });
      // expect(response.statusCode).toBe(200);
    });

    it("deletes a ${toCamelCase(name)}", async () => {
      // TODO: const response = await app.inject({ method: "DELETE", url: \`/api/${resource}/\${id}\` });
      // expect(response.statusCode).toBe(204);
    });
  });

  describe("validation", () => {
    it("rejects creating with missing/invalid fields", async () => {
      const response = await app.inject({ method: "POST", url: "/api/${resource}", payload: {} });
      expect(response.statusCode).toBe(400);
      expect(response.json().message).toBeDefined();
    });
  });

  describe("not found", () => {
    it("returns 404 for a ${toCamelCase(name)} that doesn't exist", async () => {
      const response = await app.inject({ method: "GET", url: "/api/${resource}/does-not-exist" });
      expect(response.statusCode).toBe(404);
    });
  });

  describe("authorization", () => {
    it.todo("rejects an anonymous request if this resource requires auth");
    it.todo("rejects a request from a user without the right role/permission");
  });
});
`;

  return { fileName: `${name}.test.ts`, content };
}

export interface ResourceResult {
  controller: { fileName: string; content: string; relPath: string };
  model: { fileName: string; content: string; relPath: string };
  migration: { fileName: string; content: string; relPath: string } | null;
  route: { fileName: string; content: string; relPath: string; importSnippet: string; registerSnippet: string };
  request: { fileName: string; content: string; relPath: string };
  test: { fileName: string; content: string; relPath: string };
}

export function resourceTemplate(rawName: string, driver: DbDriver = "none"): ResourceResult {
  const ctrl = controllerTemplate(rawName);
  const model = modelTemplate(rawName, driver);
  const route = routeTemplate(rawName);
  const request = requestTemplate(rawName);
  const test = testTemplate(rawName);
  const migration = isSqlDriver(driver) ? migrationTemplate(`create_${toTableName(rawName)}_table`) : null;

  return {
    controller: { ...ctrl, relPath: `app/Http/Controllers/Api/V1/${ctrl.fileName}` },
    model: { ...model, relPath: `app/Models/${model.fileName}` },
    migration: migration ? { ...migration, relPath: `database/migrations/${migration.fileName}` } : null,
    route: { ...route, relPath: `routes/${route.fileName}` },
    request: { ...request, relPath: `app/Http/Requests/${request.fileName}` },
    test: { ...test, relPath: `tests/Feature/${test.fileName}` },
  };
}

export function crudPageTemplate(rawName: string): { fileName: string; content: string } {
  const name = toPascalCase(rawName);
  const resource = toKebabCase(name);
  const label = name.replace(/([a-z])([A-Z])/g, "$1 $2");
  const camel = toCamelCase(name);

  const content = `import { useEffect, useState } from "react";

interface ${name}Item {
  id: string | number;
  [key: string]: unknown;
}

const API_URL = \`\${import.meta.env.VITE_API_URL ?? "http://localhost:4000"}/api/${resource}\`;

export default function ${name}CrudPage() {
  const [items, setItems] = useState<${name}Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<${name}Item | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  async function fetchItems() {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      const json = await res.json();
      setItems(json.data ?? []);
    } catch {
      setError("Failed to load ${label} items");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchItems(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const method = editing ? "PUT" : "POST";
    const url = editing ? \`\${API_URL}/\${editing.id}\` : API_URL;
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await res.text());
      setShowForm(false);
      setEditing(null);
      setForm({});
      await fetchItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }

  async function handleDelete(id: string | number) {
    if (!confirm("Delete this ${label}?")) return;
    try {
      await fetch(\`\${API_URL}/\${id}\`, { method: "DELETE" });
      await fetchItems();
    } catch {
      setError("Delete failed");
    }
  }

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">${label} Management</h1>
        <button
          onClick={() => { setEditing(null); setForm({}); setShowForm(true); }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + New ${label}
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            {editing ? "Edit" : "Create"} ${label}
          </h2>
          <div className="mb-4">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
            <input
              type="text"
              value={form.name ?? ""}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="Enter name..."
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
              {editing ? "Update" : "Create"}
            </button>
            <button
              type="button"
              onClick={() => { setShowForm(false); setEditing(null); }}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-12 text-center text-gray-500">Loading...</div>
      ) : items.length === 0 ? (
        <div className="py-12 text-center text-gray-500">No ${label} items yet. Create one to get started.</div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                <th className="px-6 py-3">ID</th>
                {Object.keys(items[0]).filter((k) => k !== "id").slice(0, 4).map((k) => (
                  <th key={k} className="px-6 py-3">{k}</th>
                ))}
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={String(item.id)} className="border-t border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
                  <td className="px-6 py-4 font-medium">{String(item.id)}</td>
                  {Object.entries(item).filter(([k]) => k !== "id").slice(0, 4).map(([k, v]) => (
                    <td key={k} className="px-6 py-4 text-gray-600 dark:text-gray-400">{String(v ?? "")}</td>
                  ))}
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => { setEditing(item); setForm(item as Record<string, string>); setShowForm(true); }}
                      className="mr-2 text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:underline dark:text-red-400"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
`;

  return { fileName: `${name}CrudPage.tsx`, content };
}

export function factoryTemplate(rawName: string): { fileName: string; content: string } {
  const name = toPascalCase(rawName).replace(/Factory$/, "");
  const camel = toCamelCase(name);
  const className = `${name}Factory`;

  const content = `import { randomUUID } from "node:crypto";

export interface ${name}Attrs {
  id?: string;
  name?: string;
  email?: string;
  createdAt?: Date;
  [key: string]: unknown;
}

let sequence = 0;

export class ${className} {
  private overrides: Partial<${name}Attrs> = {};

  static new(overrides: Partial<${name}Attrs> = {}): ${className} {
    const factory = new ${className}();
    factory.overrides = overrides;
    return factory;
  }

  make(overrides: Partial<${name}Attrs> = {}): ${name}Attrs {
    sequence++;
    return {
      id: randomUUID(),
      name: \`${name} \${sequence}\`,
      email: \`${camel}-\${sequence}@test.local\`,
      createdAt: new Date(),
      ...this.overrides,
      ...overrides,
    };
  }

  makeMany(count: number, overrides: Partial<${name}Attrs> = {}): ${name}Attrs[] {
    return Array.from({ length: count }, () => this.make(overrides));
  }

  static make(overrides: Partial<${name}Attrs> = {}): ${name}Attrs {
    return ${className}.new().make(overrides);
  }

  static makeMany(count: number, overrides: Partial<${name}Attrs> = {}): ${name}Attrs[] {
    return ${className}.new().makeMany(count, overrides);
  }
}
`;

  return { fileName: `${className}.ts`, content };
}
