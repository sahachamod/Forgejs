import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot } from "../utils/project.js";

const RBAC_SERVICE = `export type Role = "admin" | "editor" | "viewer" | "user";

export interface Permission {
  action: string;
  resource: string;
}

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: [{ action: "*", resource: "*" }],
  editor: [
    { action: "read", resource: "*" },
    { action: "create", resource: "*" },
    { action: "update", resource: "*" },
  ],
  viewer: [{ action: "read", resource: "*" }],
  user: [{ action: "read", resource: "own" }, { action: "update", resource: "own" }],
};

export class RBAC {
  static hasPermission(userRole: Role, action: string, resource: string): boolean {
    const permissions = ROLE_PERMISSIONS[userRole] ?? [];
    return permissions.some(
      (p) =>
        (p.action === "*" || p.action === action) &&
        (p.resource === "*" || p.resource === resource)
    );
  }

  static requirePermission(userRole: Role, action: string, resource: string): void {
    if (!RBAC.hasPermission(userRole, action, resource)) {
      throw Object.assign(new Error(\`Forbidden: \${action} on \${resource} requires higher permissions\`), { statusCode: 403 });
    }
  }

  static getRoles(): Role[] {
    return Object.keys(ROLE_PERMISSIONS) as Role[];
  }

  static getPermissions(role: Role): Permission[] {
    return ROLE_PERMISSIONS[role] ?? [];
  }
}
`;

const RBAC_MIDDLEWARE = `import type { FastifyRequest, FastifyReply } from "fastify";
import { RBAC, type Role } from "../../Services/RBAC.js";

export function requireRole(...roles: Role[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = (request as Record<string, any>).user;
    if (!user?.role) {
      return reply.code(401).send({ error: "Authentication required" });
    }
    if (!roles.includes(user.role)) {
      return reply.code(403).send({ error: "Insufficient permissions" });
    }
  };
}

export function requirePermission(action: string, resource: string) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = (request as Record<string, any>).user;
    if (!user?.role) {
      return reply.code(401).send({ error: "Authentication required" });
    }
    if (!RBAC.hasPermission(user.role, action, resource)) {
      return reply.code(403).send({ error: \`Forbidden: \${action} on \${resource}\` });
    }
  };
}
`;

const RBAC_MIGRATION = `exports.up = function (knex) {
  return knex.schema
    .createTable("roles", (table) => {
      table.uuid("id").primary().defaultTo(knex.fn.uuid());
      table.string("name").notNullable().unique();
      table.string("description");
      table.timestamps(true, true);
    })
    .createTable("permissions", (table) => {
      table.uuid("id").primary().defaultTo(knex.fn.uuid());
      table.string("action").notNullable();
      table.string("resource").notNullable();
      table.string("description");
      table.unique(["action", "resource"]);
      table.timestamps(true, true);
    })
    .createTable("role_permissions", (table) => {
      table.uuid("role_id").references("id").inTable("roles").onDelete("CASCADE");
      table.uuid("permission_id").references("id").inTable("permissions").onDelete("CASCADE");
      table.primary(["role_id", "permission_id"]);
    });
};

exports.down = function (knex) {
  return knex.schema
    .dropTableIfExists("role_permissions")
    .dropTableIfExists("permissions")
    .dropTableIfExists("roles");
};
`;

export function registerRbacCommand(program: Command) {
  program
    .command("rbac:init")
    .description("Add role-based access control with roles, permissions, and guard middleware")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);

      const servicePath = path.join(srcDir, "app", "Services", "RBAC.ts");
      if (await fs.pathExists(servicePath)) {
        log.warn("RBAC already initialized.");
        return;
      }

      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, RBAC_SERVICE, "utf8");
      log.success("Created apps/api/src/app/Services/RBAC.ts");

      const middlewarePath = path.join(srcDir, "app", "Http", "Middleware", "RBACMiddleware.ts");
      await fs.ensureDir(path.dirname(middlewarePath));
      await fs.writeFile(middlewarePath, RBAC_MIDDLEWARE, "utf8");
      log.success("Created RBACMiddleware.ts");

      const timestamp = new Date().toISOString().replace(/[-T:.Z]/g, "").slice(0, 14);
      const migrationPath = path.join(srcDir, "database", "migrations", `${timestamp}_create-rbac-tables.cjs`);
      await fs.ensureDir(path.dirname(migrationPath));
      await fs.writeFile(migrationPath, RBAC_MIGRATION, "utf8");
      log.success("Created RBAC migration");

      log.title("RBAC initialized!");
      console.log("  Usage:");
      console.log('    import { requireRole } from "../app/Http/Middleware/RBACMiddleware.js";');
      console.log('    fastify.get("/admin", { preHandler: requireRole("admin") }, handler);');
      console.log('    fastify.put("/posts/:id", { preHandler: requirePermission("update", "posts") }, handler);');
    });
}
