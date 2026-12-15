import { toCamelCase, toKebabCase, toPascalCase, toTableName } from "../utils/strings.js";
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
