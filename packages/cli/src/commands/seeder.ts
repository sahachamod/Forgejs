import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot } from "../utils/project.js";
import { toPascalCase, toTableName, assertSafeName } from "../utils/strings.js";

function seederTemplate(name: string): string {
  const pascal = toPascalCase(name);
  const table = toTableName(name);
  return `/**
 * @param { import("knex").Knex } knex
 */
exports.seed = async function (knex) {
  // Deletes ALL existing entries
  await knex("${table}").del();

  // Insert seed entries
  await knex("${table}").insert([
    { name: "${pascal} 1" },
    { name: "${pascal} 2" },
    { name: "${pascal} 3" },
  ]);
};
`;
}

export function registerSeederCommand(program: Command) {
  program
    .command("make:seeder <name>")
    .description("Create a named database seeder file")
    .action(async (name: string) => {
      assertSafeName(name);
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);

      const seedDir = path.join(srcDir, "database", "seeds");
      await fs.ensureDir(seedDir);

      const fileName = `${toTableName(name)}.cjs`;
      const seederPath = path.join(seedDir, fileName);

      if (await fs.pathExists(seederPath)) {
        log.warn(`Seeder "${fileName}" already exists.`);
        return;
      }

      await fs.writeFile(seederPath, seederTemplate(name), "utf8");
      log.success(`Created database/seeds/${fileName}`);
      console.log(`  Run: forgejs db:seed`);
    });
}
