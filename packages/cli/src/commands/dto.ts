import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot } from "../utils/project.js";
import { toPascalCase, assertSafeName } from "../utils/strings.js";

function dtoTemplate(name: string): string {
  const pascal = toPascalCase(name);
  return `export interface ${pascal}DTO {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export class ${pascal}Transformer {
  static toDTO(raw: Record<string, unknown>): ${pascal}DTO {
    return {
      id: String(raw.id),
      name: String(raw.name ?? ""),
      createdAt: raw.created_at ? new Date(raw.created_at as string).toISOString() : "",
      updatedAt: raw.updated_at ? new Date(raw.updated_at as string).toISOString() : "",
    };
  }

  static toDTOList(items: Record<string, unknown>[]): ${pascal}DTO[] {
    return items.map(${pascal}Transformer.toDTO);
  }

  static paginated(items: Record<string, unknown>[], total: number, page: number, perPage: number) {
    return {
      data: ${pascal}Transformer.toDTOList(items),
      meta: {
        total,
        page,
        per_page: perPage,
        last_page: Math.ceil(total / perPage),
      },
    };
  }
}
`;
}

export function registerDtoCommand(program: Command) {
  program
    .command("make:dto <name>")
    .description("Create a Data Transfer Object for clean API response shaping")
    .action(async (name: string) => {
      assertSafeName(name);
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const pascal = toPascalCase(name);

      const dtoPath = path.join(srcDir, "app", "DTOs", `${pascal}DTO.ts`);
      if (await fs.pathExists(dtoPath)) {
        log.warn(`DTO "${pascal}DTO" already exists.`);
        return;
      }

      await fs.ensureDir(path.dirname(dtoPath));
      await fs.writeFile(dtoPath, dtoTemplate(name), "utf8");
      log.success(`Created apps/api/src/app/DTOs/${pascal}DTO.ts`);
    });
}
