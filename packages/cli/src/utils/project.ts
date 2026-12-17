import fs from "fs-extra";
import path from "node:path";
import { assertSafeName } from "./strings.js";

export function findProjectRoot(startDir: string): string {
  let dir = startDir;
  while (true) {
    if (fs.existsSync(path.join(dir, "forgejs.config.json"))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new Error(
        "Could not find a ForgeJS project (no forgejs.config.json found). Run this inside a project created with `forgejs new`."
      );
    }
    dir = parent;
  }
}

export function apiSrcDir(projectRoot: string): string {
  return path.join(projectRoot, "apps", "api", "src");
}

export function apiDir(projectRoot: string): string {
  return path.join(projectRoot, "apps", "api");
}

export function webSrcDir(projectRoot: string): string {
  return path.join(projectRoot, "apps", "web", "src");
}

export type ProjectType = "fullstack" | "api";
export const PROJECT_TYPES: ProjectType[] = ["fullstack", "api"];
export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  fullstack: "Full-Stack (API + Web)",
  api: "API Only (Fastify backend)",
};

export type ForgeConfig = {
  name: string;
  type: ProjectType;
  database: { driver: string };
  auth?: { strategy: string };
};

export async function readProjectConfig(projectRoot: string): Promise<ForgeConfig> {
  const config: ForgeConfig = await fs.readJSON(path.join(projectRoot, "forgejs.config.json"));
  assertSafeName(config.name, "project name in forgejs.config.json");
  return config;
}
