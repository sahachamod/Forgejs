import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot } from "../utils/project.js";

const TENANT_SERVICE = `export interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan: string;
  settings: Record<string, unknown>;
  createdAt: Date;
}

export class TenantService {
  private static currentTenant: Tenant | null = null;

  static setCurrent(tenant: Tenant): void {
    TenantService.currentTenant = tenant;
  }

  static getCurrent(): Tenant | null {
    return TenantService.currentTenant;
  }

  static requireCurrent(): Tenant {
    if (!TenantService.currentTenant) {
      throw new Error("No tenant context. Ensure TenantMiddleware is registered.");
    }
    return TenantService.currentTenant;
  }

  static scopeQuery(baseQuery: string, tenantId?: string): string {
    const id = tenantId ?? TenantService.requireCurrent().id;
    return \`\${baseQuery} WHERE tenant_id = '\${id}'\`;
  }
}
`;

const TENANT_MIDDLEWARE = `import type { FastifyRequest, FastifyReply } from "fastify";
import { TenantService, type Tenant } from "../../Services/Tenant.js";

export async function tenantMiddleware(request: FastifyRequest, reply: FastifyReply) {
  // Resolve tenant from subdomain, header, or path
  const tenantSlug =
    (request.headers["x-tenant-id"] as string) ??
    request.hostname.split(".")[0] ??
    null;

  if (!tenantSlug || tenantSlug === "www" || tenantSlug === "api") {
    // No tenant context required for public routes
    return;
  }

  // TODO: Look up tenant from your database
  // const tenant = await db("tenants").where({ slug: tenantSlug }).first();
  // For now, create a placeholder:
  const tenant: Tenant = {
    id: tenantSlug,
    name: tenantSlug,
    slug: tenantSlug,
    plan: "free",
    settings: {},
    createdAt: new Date(),
  };

  if (!tenant) {
    return reply.code(404).send({ error: "Tenant not found" });
  }

  TenantService.setCurrent(tenant);
  (request as Record<string, unknown>).tenant = tenant;
}
`;

const TENANT_MIGRATION = `/**
 * @param { import("knex").Knex } knex
 */
exports.up = function (knex) {
  return knex.schema.createTable("tenants", (table) => {
    table.uuid("id").primary().defaultTo(knex.fn.uuid());
    table.string("name").notNullable();
    table.string("slug").notNullable().unique();
    table.string("plan").defaultTo("free");
    table.jsonb("settings").defaultTo("{}");
    table.timestamps(true, true);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists("tenants");
};
`;

export function registerTenantCommand(program: Command) {
  program
    .command("tenant:init")
    .description("Add multi-tenancy with row-level isolation, tenant middleware, and migration")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);

      const servicePath = path.join(srcDir, "app", "Services", "Tenant.ts");
      if (await fs.pathExists(servicePath)) {
        log.warn("Multi-tenancy already initialized (Services/Tenant.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, TENANT_SERVICE, "utf8");
      log.success("Created apps/api/src/app/Services/Tenant.ts");

      const middlewarePath = path.join(srcDir, "app", "Http", "Middleware", "TenantMiddleware.ts");
      await fs.ensureDir(path.dirname(middlewarePath));
      await fs.writeFile(middlewarePath, TENANT_MIDDLEWARE, "utf8");
      log.success("Created apps/api/src/app/Http/Middleware/TenantMiddleware.ts");

      const timestamp = new Date().toISOString().replace(/[-T:.Z]/g, "").slice(0, 14);
      const migrationPath = path.join(srcDir, "database", "migrations", `${timestamp}_create-tenants-table.cjs`);
      await fs.ensureDir(path.dirname(migrationPath));
      await fs.writeFile(migrationPath, TENANT_MIGRATION, "utf8");
      log.success(`Created migration: ${timestamp}_create-tenants-table.cjs`);

      log.title("Multi-tenancy initialized!");
      console.log("  Service:    apps/api/src/app/Services/Tenant.ts");
      console.log("  Middleware: apps/api/src/app/Http/Middleware/TenantMiddleware.ts");
      console.log("  Migration:  create-tenants-table");
      console.log("");
      console.log("  Tenant resolution (in order):");
      console.log("    1. X-Tenant-ID header");
      console.log("    2. Subdomain (tenant.yourdomain.com)");
      console.log("");
      console.log("  Usage:");
      console.log('    import { TenantService } from "../app/Services/Tenant.js";');
      console.log("    const tenant = TenantService.requireCurrent();");
      console.log('    const query = TenantService.scopeQuery("SELECT * FROM posts");');
      console.log("");
      console.log("  Register middleware globally:");
      console.log('    fastify.addHook("onRequest", tenantMiddleware);');
    });
}
