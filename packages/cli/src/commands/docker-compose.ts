import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig } from "../utils/project.js";

function composeFile(name: string, dbDriver: string): string {
  const services: string[] = [];

  services.push(`  app:
    build: .
    ports:
      - "4000:4000"
      - "5173:5173"
    volumes:
      - .:/app
      - /app/node_modules
    env_file:
      - apps/api/.env
    depends_on:`);

  const depends: string[] = [];

  if (dbDriver === "postgres") {
    depends.push("      - postgres");
    services.push(`  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: forge
      POSTGRES_PASSWORD: forge
      POSTGRES_DB: ${name}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U forge"]
      interval: 5s
      timeout: 3s
      retries: 5`);
  } else if (dbDriver === "mysql") {
    depends.push("      - mysql");
    services.push(`  mysql:
    image: mysql:8
    ports:
      - "3306:3306"
    environment:
      MYSQL_ROOT_PASSWORD: forge
      MYSQL_DATABASE: ${name}
      MYSQL_USER: forge
      MYSQL_PASSWORD: forge
    volumes:
      - mysqldata:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 5s
      timeout: 3s
      retries: 5`);
  }

  services.push(`  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redisdata:/data`);
  depends.push("      - redis");

  services.push(`  minio:
    image: minio/minio
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    volumes:
      - miniodata:/data
    command: server /data --console-address ":9001"`);

  services.push(`  mailpit:
    image: axllent/mailpit
    ports:
      - "1025:1025"
      - "8025:8025"`);

  const volumes: string[] = ["redisdata:", "miniodata:"];
  if (dbDriver === "postgres") volumes.unshift("pgdata:");
  if (dbDriver === "mysql") volumes.unshift("mysqldata:");

  const appDepends = depends.length ? `\n${depends.join("\n")}` : "";

  let yml = `version: "3.8"

services:
  app:
    build: .
    ports:
      - "4000:4000"
      - "5173:5173"
    volumes:
      - .:/app
      - /app/node_modules
    env_file:
      - apps/api/.env
    depends_on:${appDepends}
      - redis

`;

  for (const svc of services.slice(1)) {
    yml += `${svc}\n\n`;
  }

  yml += `volumes:\n${volumes.map((v) => `  ${v}`).join("\n")}\n`;
  return yml;
}

const DOCKERIGNORE = `node_modules
dist
.git
.env
*.log
.DS_Store
`;

export function registerDockerComposeCommand(program: Command) {
  program
    .command("docker:compose")
    .description("Generate docker-compose.yml with DB, Redis, MinIO, and Mailpit")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);

      const composePath = path.join(root, "docker-compose.yml");
      if (await fs.pathExists(composePath)) {
        log.warn("docker-compose.yml already exists.");
        return;
      }

      await fs.writeFile(composePath, composeFile(config.name, config.database.driver), "utf8");
      log.success("Created docker-compose.yml");

      const ignorePath = path.join(root, ".dockerignore");
      if (!(await fs.pathExists(ignorePath))) {
        await fs.writeFile(ignorePath, DOCKERIGNORE, "utf8");
        log.success("Created .dockerignore");
      }

      log.title("Docker Compose environment created!");
      console.log("  Services:");
      console.log("    app       — Your ForgeJS app (port 4000 + 5173)");
      if (config.database.driver === "postgres") {
        console.log("    postgres  — PostgreSQL 16 (port 5432)");
      } else if (config.database.driver === "mysql") {
        console.log("    mysql     — MySQL 8 (port 3306)");
      }
      console.log("    redis     — Redis 7 (port 6379)");
      console.log("    minio     — S3-compatible storage (port 9000, console 9001)");
      console.log("    mailpit   — Email catcher (SMTP 1025, UI 8025)");
      console.log("");
      console.log("  Usage:");
      console.log("    docker compose up -d");
      console.log("    docker compose logs -f app");
    });
}
