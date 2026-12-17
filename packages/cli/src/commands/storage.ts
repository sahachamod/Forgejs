import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const STORAGE_CONFIG = `import path from "node:path";

export type StorageDriver = "local" | "s3";

export interface StorageConfig {
  driver: StorageDriver;
  local: { root: string };
  s3: {
    bucket: string;
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
    endpoint?: string;
  };
}

export const storageConfig: StorageConfig = {
  driver: (process.env.STORAGE_DRIVER as StorageDriver) ?? "local",
  local: {
    root: process.env.STORAGE_LOCAL_ROOT ?? path.resolve("storage/uploads"),
  },
  s3: {
    bucket: process.env.S3_BUCKET ?? "",
    region: process.env.S3_REGION ?? "us-east-1",
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
    endpoint: process.env.S3_ENDPOINT,
  },
};
`;

const STORAGE_SERVICE = `import fs from "fs-extra";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { storageConfig } from "../../config/storage.js";

export class Storage {
  static async put(file: Buffer, originalName: string, folder = ""): Promise<string> {
    const ext = path.extname(originalName);
    const key = \`\${folder ? folder + "/" : ""}\${randomUUID()}\${ext}\`;

    if (storageConfig.driver === "local") {
      const dest = path.join(storageConfig.local.root, key);
      await fs.ensureDir(path.dirname(dest));
      await fs.writeFile(dest, file);
      return key;
    }

    // S3-compatible upload
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: storageConfig.s3.region,
      credentials: {
        accessKeyId: storageConfig.s3.accessKeyId,
        secretAccessKey: storageConfig.s3.secretAccessKey,
      },
      ...(storageConfig.s3.endpoint ? { endpoint: storageConfig.s3.endpoint, forcePathStyle: true } : {}),
    });
    await client.send(new PutObjectCommand({
      Bucket: storageConfig.s3.bucket,
      Key: key,
      Body: file,
    }));
    return key;
  }

  static async get(key: string): Promise<Buffer> {
    if (storageConfig.driver === "local") {
      return fs.readFile(path.join(storageConfig.local.root, key));
    }
    const { S3Client, GetObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: storageConfig.s3.region,
      credentials: {
        accessKeyId: storageConfig.s3.accessKeyId,
        secretAccessKey: storageConfig.s3.secretAccessKey,
      },
      ...(storageConfig.s3.endpoint ? { endpoint: storageConfig.s3.endpoint, forcePathStyle: true } : {}),
    });
    const result = await client.send(new GetObjectCommand({
      Bucket: storageConfig.s3.bucket,
      Key: key,
    }));
    const chunks: Buffer[] = [];
    for await (const chunk of result.Body as AsyncIterable<Buffer>) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }

  static async delete(key: string): Promise<void> {
    if (storageConfig.driver === "local") {
      const filePath = path.join(storageConfig.local.root, key);
      if (await fs.pathExists(filePath)) await fs.remove(filePath);
      return;
    }
    const { S3Client, DeleteObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: storageConfig.s3.region,
      credentials: {
        accessKeyId: storageConfig.s3.accessKeyId,
        secretAccessKey: storageConfig.s3.secretAccessKey,
      },
      ...(storageConfig.s3.endpoint ? { endpoint: storageConfig.s3.endpoint, forcePathStyle: true } : {}),
    });
    await client.send(new DeleteObjectCommand({
      Bucket: storageConfig.s3.bucket,
      Key: key,
    }));
  }

  static url(key: string): string {
    if (storageConfig.driver === "local") {
      return \`/storage/\${key}\`;
    }
    const { bucket, region, endpoint } = storageConfig.s3;
    if (endpoint) return \`\${endpoint}/\${bucket}/\${key}\`;
    return \`https://\${bucket}.s3.\${region}.amazonaws.com/\${key}\`;
  }
}
`;

const ENV_VARS = `
# ── Storage ──────────────────────────────────────────────────────────
STORAGE_DRIVER=local
STORAGE_LOCAL_ROOT=storage/uploads
# S3_BUCKET=my-bucket
# S3_REGION=us-east-1
# S3_ACCESS_KEY_ID=
# S3_SECRET_ACCESS_KEY=
# S3_ENDPOINT=       # for Cloudflare R2 / MinIO
`;

export function registerStorageCommand(program: Command) {
  program
    .command("storage:init")
    .description("Add file storage support (local + S3/R2) to this project")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const configPath = path.join(srcDir, "config", "storage.ts");
      if (await fs.pathExists(configPath)) {
        log.warn("Storage already initialized (config/storage.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(configPath));
      await fs.writeFile(configPath, STORAGE_CONFIG, "utf8");
      log.success("Created apps/api/src/config/storage.ts");

      const servicePath = path.join(srcDir, "app", "Services", "Storage.ts");
      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, STORAGE_SERVICE, "utf8");
      log.success("Created apps/api/src/app/Services/Storage.ts");

      const uploadsDir = path.join(apiRoot, "storage", "uploads");
      await fs.ensureDir(uploadsDir);
      await fs.writeFile(path.join(uploadsDir, ".gitkeep"), "", "utf8");
      log.success("Created apps/api/storage/uploads/");

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("STORAGE_DRIVER")) {
          await fs.appendFile(envPath, ENV_VARS);
          log.success("Added storage env vars to .env.example");
        }
      }

      const envFile = path.join(apiRoot, ".env");
      if (await fs.pathExists(envFile)) {
        const existing = await fs.readFile(envFile, "utf8");
        if (!existing.includes("STORAGE_DRIVER")) {
          await fs.appendFile(envFile, ENV_VARS);
        }
      }

      log.title("Storage initialized!");
      console.log("  Local driver: files saved to apps/api/storage/uploads/");
      console.log("  S3 driver:    set S3_* env vars and STORAGE_DRIVER=s3");
      console.log("");
      console.log("  Usage:");
      console.log('    import { Storage } from "../app/Services/Storage.js";');
      console.log('    const key = await Storage.put(buffer, "photo.jpg", "avatars");');
      console.log("    const url = Storage.url(key);");
      console.log("");
      console.log("  For S3/R2: npm install @aws-sdk/client-s3");
    });
}
