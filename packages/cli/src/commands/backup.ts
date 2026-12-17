import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig, apiDir } from "../utils/project.js";
import { run, runCapture } from "../utils/exec.js";

export function registerBackupCommands(program: Command) {
  program
    .command("backup:db")
    .description("Create a database backup dump file")
    .option("-o, --output <path>", "Output file path")
    .action(async (opts: { output?: string }) => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const apiRoot = apiDir(root);
      const driver = config.database.driver;

      const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const backupsDir = path.join(apiRoot, "backups");
      await fs.ensureDir(backupsDir);

      if (driver === "postgres") {
        const dbUrl = process.env.DATABASE_URL;
        if (!dbUrl) {
          log.error("DATABASE_URL env var is required for PostgreSQL backup.");
          log.info("Set it in apps/api/.env or export it.");
          process.exitCode = 1;
          return;
        }
        const outFile = opts.output ?? path.join(backupsDir, `backup-${timestamp}.sql`);
        log.info("Creating PostgreSQL dump...");
        try {
          await run("pg_dump", [dbUrl, "-f", outFile], root);
          const stat = await fs.stat(outFile);
          log.success(`Backup created: ${outFile} (${formatSize(stat.size)})`);
        } catch {
          log.error("pg_dump failed. Is PostgreSQL client installed?");
          process.exitCode = 1;
        }
      } else if (driver === "mysql") {
        const host = process.env.DB_HOST ?? "localhost";
        const port = process.env.DB_PORT ?? "3306";
        const user = process.env.DB_USER ?? "root";
        const pass = process.env.DB_PASSWORD ?? "";
        const db = process.env.DB_DATABASE ?? config.name;
        const outFile = opts.output ?? path.join(backupsDir, `backup-${timestamp}.sql`);
        log.info("Creating MySQL dump...");
        try {
          const args = ["-h", host, "-P", port, "-u", user, db, `--result-file=${outFile}`];
          if (pass) args.push(`-p${pass}`);
          await run("mysqldump", args, root);
          const stat = await fs.stat(outFile);
          log.success(`Backup created: ${outFile} (${formatSize(stat.size)})`);
        } catch {
          log.error("mysqldump failed. Is MySQL client installed?");
          process.exitCode = 1;
        }
      } else if (driver === "sqlite") {
        const dbPath = process.env.DATABASE_URL?.replace("file:", "") ?? path.join(apiRoot, "database.sqlite");
        if (!(await fs.pathExists(dbPath))) {
          log.error(`SQLite database not found at ${dbPath}`);
          process.exitCode = 1;
          return;
        }
        const outFile = opts.output ?? path.join(backupsDir, `backup-${timestamp}.sqlite`);
        log.info("Copying SQLite database...");
        await fs.copy(dbPath, outFile);
        const stat = await fs.stat(outFile);
        log.success(`Backup created: ${outFile} (${formatSize(stat.size)})`);
      } else if (driver === "mongodb") {
        const dbUrl = process.env.DATABASE_URL ?? "mongodb://localhost:27017";
        const outDir = opts.output ?? path.join(backupsDir, `backup-${timestamp}`);
        log.info("Creating MongoDB dump...");
        try {
          await run("mongodump", ["--uri", dbUrl, "--out", outDir], root);
          log.success(`Backup created: ${outDir}/`);
        } catch {
          log.error("mongodump failed. Is MongoDB tools installed?");
          process.exitCode = 1;
        }
      } else {
        log.error(`Backup not supported for database driver: ${driver}`);
        process.exitCode = 1;
      }
    });

  program
    .command("backup:restore <file>")
    .description("Restore a database from a backup file")
    .action(async (file: string) => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const driver = config.database.driver;

      if (!(await fs.pathExists(file))) {
        log.error(`Backup file not found: ${file}`);
        process.exitCode = 1;
        return;
      }

      if (driver === "postgres") {
        const dbUrl = process.env.DATABASE_URL;
        if (!dbUrl) {
          log.error("DATABASE_URL env var is required.");
          process.exitCode = 1;
          return;
        }
        log.info("Restoring PostgreSQL from backup...");
        try {
          await run("psql", [dbUrl, "-f", file], root);
          log.success("Database restored successfully.");
        } catch {
          log.error("psql restore failed.");
          process.exitCode = 1;
        }
      } else if (driver === "mysql") {
        const host = process.env.DB_HOST ?? "localhost";
        const user = process.env.DB_USER ?? "root";
        const pass = process.env.DB_PASSWORD ?? "";
        const db = process.env.DB_DATABASE ?? config.name;
        log.info("Restoring MySQL from backup...");
        try {
          const args = ["-h", host, "-u", user, db, "-e", `source ${file}`];
          if (pass) args.push(`-p${pass}`);
          await run("mysql", args, root);
          log.success("Database restored successfully.");
        } catch {
          log.error("mysql restore failed.");
          process.exitCode = 1;
        }
      } else if (driver === "sqlite") {
        const apiRoot = apiDir(root);
        const dbPath = process.env.DATABASE_URL?.replace("file:", "") ?? path.join(apiRoot, "database.sqlite");
        log.info("Restoring SQLite database...");
        await fs.copy(file, dbPath, { overwrite: true });
        log.success("Database restored successfully.");
      } else {
        log.error(`Restore not supported for driver: ${driver}`);
        process.exitCode = 1;
      }
    });
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
