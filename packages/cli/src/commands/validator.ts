import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";
import { toPascalCase, assertSafeName } from "../utils/strings.js";

function validatorTemplate(name: string): string {
  const pascal = toPascalCase(name);
  return `import { Type, type Static } from "@sinclair/typebox";

export const Create${pascal}Schema = Type.Object({
  name: Type.String({ minLength: 1, maxLength: 255 }),
  email: Type.Optional(Type.String({ format: "email" })),
  // Add your fields here
});

export const Update${pascal}Schema = Type.Partial(Create${pascal}Schema);

export const ${pascal}ParamsSchema = Type.Object({
  id: Type.String({ minLength: 1 }),
});

export const ${pascal}QuerySchema = Type.Object({
  page: Type.Optional(Type.Number({ minimum: 1, default: 1 })),
  per_page: Type.Optional(Type.Number({ minimum: 1, maximum: 100, default: 25 })),
  q: Type.Optional(Type.String()),
});

export type Create${pascal}Input = Static<typeof Create${pascal}Schema>;
export type Update${pascal}Input = Static<typeof Update${pascal}Schema>;
export type ${pascal}Params = Static<typeof ${pascal}ParamsSchema>;
export type ${pascal}Query = Static<typeof ${pascal}QuerySchema>;

// Usage in routes:
//   fastify.post("/api/${name.toLowerCase()}s", {
//     schema: { body: Create${pascal}Schema },
//   }, handler);
`;
}

export function registerValidatorCommand(program: Command) {
  program
    .command("make:validator <name>")
    .description("Create a TypeBox request validation schema")
    .action(async (name: string) => {
      assertSafeName(name);
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);
      const pascal = toPascalCase(name);

      const validatorPath = path.join(srcDir, "app", "Validators", `${pascal}Validator.ts`);
      if (await fs.pathExists(validatorPath)) {
        log.warn(`Validator "${pascal}Validator" already exists.`);
        return;
      }

      await fs.ensureDir(path.dirname(validatorPath));
      await fs.writeFile(validatorPath, validatorTemplate(name), "utf8");
      log.success(`Created apps/api/src/app/Validators/${pascal}Validator.ts`);

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        if (!pkg.dependencies?.["@sinclair/typebox"]) {
          pkg.dependencies = { ...pkg.dependencies, "@sinclair/typebox": "^0.34.0" };
          await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
          log.success("Added @sinclair/typebox to package.json");
        }
      }
    });
}
