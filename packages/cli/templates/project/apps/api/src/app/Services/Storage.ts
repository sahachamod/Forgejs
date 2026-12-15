import fs from "node:fs/promises";
import path from "node:path";

const ROOT = path.join(process.cwd(), "storage", "app");

/**
 * Rejects any key that would resolve outside ROOT (e.g. "../../etc/passwd" or an
 * absolute path) before it ever reaches the filesystem - relativePath is often
 * caller-controlled (a route param, a user-chosen filename), so this is the one
 * place that has to hold the line.
 */
function resolveSafe(relativePath: string): string {
  const fullPath = path.resolve(ROOT, relativePath);
  if (fullPath !== ROOT && !fullPath.startsWith(ROOT + path.sep)) {
    throw new Error(`Storage key "${relativePath}" resolves outside the storage root.`);
  }
  return fullPath;
}

/**
 * Local-disk file storage under storage/app, served back out at /storage
 * (see plugins/storage.ts). Swap this for an S3 driver behind the same
 * three methods if files need to survive past this one machine.
 */
export class Storage {
  static async put(relativePath: string, contents: string | Buffer): Promise<void> {
    const fullPath = resolveSafe(relativePath);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, contents);
  }

  static get(relativePath: string): Promise<Buffer> {
    return fs.readFile(resolveSafe(relativePath));
  }

  static async delete(relativePath: string): Promise<void> {
    await fs.rm(resolveSafe(relativePath), { force: true });
  }

  static url(relativePath: string): string {
    return `/storage/${relativePath}`;
  }
}
