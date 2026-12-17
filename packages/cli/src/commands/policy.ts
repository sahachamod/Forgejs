import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot } from "../utils/project.js";
import { toPascalCase, assertSafeName } from "../utils/strings.js";

function policyTemplate(name: string): string {
  const pascal = toPascalCase(name);
  return `interface User {
  id: string;
  role: string;
}

interface ${pascal} {
  id: string;
  userId?: string;
  [key: string]: unknown;
}

export class ${pascal}Policy {
  static viewAny(user: User): boolean {
    return true;
  }

  static view(user: User, ${name.toLowerCase()}: ${pascal}): boolean {
    return true;
  }

  static create(user: User): boolean {
    return ["admin", "editor"].includes(user.role);
  }

  static update(user: User, ${name.toLowerCase()}: ${pascal}): boolean {
    if (user.role === "admin") return true;
    return ${name.toLowerCase()}.userId === user.id;
  }

  static delete(user: User, ${name.toLowerCase()}: ${pascal}): boolean {
    if (user.role === "admin") return true;
    return ${name.toLowerCase()}.userId === user.id;
  }
}
`;
}

export function registerPolicyCommand(program: Command) {
  program
    .command("make:policy <name>")
    .description("Create an authorization policy class for a resource")
    .action(async (name: string) => {
      assertSafeName(name);
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const pascal = toPascalCase(name);

      const policyPath = path.join(srcDir, "app", "Policies", `${pascal}Policy.ts`);
      if (await fs.pathExists(policyPath)) {
        log.warn(`Policy "${pascal}Policy" already exists.`);
        return;
      }

      await fs.ensureDir(path.dirname(policyPath));
      await fs.writeFile(policyPath, policyTemplate(name), "utf8");
      log.success(`Created apps/api/src/app/Policies/${pascal}Policy.ts`);
    });
}
