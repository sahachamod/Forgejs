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

export function modelTemplate(rawName: string, driver: DbDriver = "none"): { fileName: string; content: string } {
  const name = toPascalCase(rawName);
  const table = toTableName(name);

  if (isSqlDriver(driver)) {
    const content = `import { db } from "../../config/database.js";

export interface ${name}Attributes {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  [key: string]: unknown;
}

/**
 * SQL model backed by Knex. Columns come from the "${table}" table -
 * create it with \`forgejs make:migration create_${table}_table\`.
 */
export class ${name} {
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
import ${ctrlVar} from "../app/controllers/${ctrlClass}.js";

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
