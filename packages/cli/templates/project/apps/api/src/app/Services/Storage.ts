import fs from "node:fs/promises";
import path from "node:path";

const ROOT = path.join(process.cwd(), "storage", "app");

/**
 * Local-disk file storage under storage/app, served back out at /storage
 * (see plugins/storage.ts). Swap this for an S3 driver behind the same
 * three methods if files need to survive past this one machine.
 */
export class Storage {
  static async put(relativePath: string, contents: string | Buffer): Promise<void> {
    const fullPath = path.join(ROOT, relativePath);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, contents);
  }

  static get(relativePath: string): Promise<Buffer> {
    return fs.readFile(path.join(ROOT, relativePath));
  }

  static async delete(relativePath: string): Promise<void> {
    await fs.rm(path.join(ROOT, relativePath), { force: true });
  }

  static url(relativePath: string): string {
    return `/storage/${relativePath}`;
  }
}
