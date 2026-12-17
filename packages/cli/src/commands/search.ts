import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const SEARCH_SERVICE = `export interface SearchDocument {
  id: string | number;
  [key: string]: unknown;
}

export interface SearchResult<T> {
  hits: T[];
  totalHits: number;
  processingTimeMs: number;
}

export class Search {
  private static client: import("meilisearch").MeiliSearch | null = null;

  private static getClient() {
    if (!Search.client) {
      const { MeiliSearch } = require("meilisearch");
      Search.client = new MeiliSearch({
        host: process.env.MEILISEARCH_HOST ?? "http://localhost:7700",
        apiKey: process.env.MEILISEARCH_API_KEY,
      });
    }
    return Search.client!;
  }

  static async index(indexName: string, documents: SearchDocument[]): Promise<void> {
    const idx = Search.getClient().index(indexName);
    await idx.addDocuments(documents);
  }

  static async search<T extends SearchDocument = SearchDocument>(
    indexName: string,
    query: string,
    options?: { limit?: number; offset?: number; filter?: string; sort?: string[] }
  ): Promise<SearchResult<T>> {
    const idx = Search.getClient().index(indexName);
    const result = await idx.search<T>(query, {
      limit: options?.limit ?? 20,
      offset: options?.offset ?? 0,
      filter: options?.filter,
      sort: options?.sort,
    });
    return {
      hits: result.hits,
      totalHits: result.estimatedTotalHits ?? result.hits.length,
      processingTimeMs: result.processingTimeMs,
    };
  }

  static async delete(indexName: string, ids: Array<string | number>): Promise<void> {
    const idx = Search.getClient().index(indexName);
    await idx.deleteDocuments(ids);
  }

  static async createIndex(
    name: string,
    options?: { primaryKey?: string; searchableAttributes?: string[]; filterableAttributes?: string[]; sortableAttributes?: string[] }
  ): Promise<void> {
    const client = Search.getClient();
    await client.createIndex(name, { primaryKey: options?.primaryKey ?? "id" });
    const idx = client.index(name);
    if (options?.searchableAttributes) await idx.updateSearchableAttributes(options.searchableAttributes);
    if (options?.filterableAttributes) await idx.updateFilterableAttributes(options.filterableAttributes);
    if (options?.sortableAttributes) await idx.updateSortableAttributes(options.sortableAttributes);
  }
}
`;

const ENV_VARS = `
# ── Search (MeiliSearch) ────────────────────────────────────────────
MEILISEARCH_HOST=http://localhost:7700
# MEILISEARCH_API_KEY=
`;

export function registerSearchCommand(program: Command) {
  program
    .command("search:init")
    .description("Add full-text search with MeiliSearch — index, search, and filter")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const servicePath = path.join(srcDir, "app", "Services", "Search.ts");
      if (await fs.pathExists(servicePath)) {
        log.warn("Search already initialized (Services/Search.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, SEARCH_SERVICE, "utf8");
      log.success("Created apps/api/src/app/Services/Search.ts");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = { ...pkg.dependencies, meilisearch: "^0.44.0" };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added meilisearch to apps/api/package.json");
      }

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("MEILISEARCH_HOST")) {
          await fs.appendFile(envPath, ENV_VARS);
        }
      }
      const envFile = path.join(apiRoot, ".env");
      if (await fs.pathExists(envFile)) {
        const existing = await fs.readFile(envFile, "utf8");
        if (!existing.includes("MEILISEARCH_HOST")) {
          await fs.appendFile(envFile, ENV_VARS);
        }
      }

      log.title("Search initialized!");
      console.log("  Service: apps/api/src/app/Services/Search.ts");
      console.log("");
      console.log("  Usage:");
      console.log('    import { Search } from "../app/Services/Search.js";');
      console.log('    await Search.createIndex("posts", {');
      console.log('      searchableAttributes: ["title", "content"],');
      console.log('      filterableAttributes: ["category", "published"],');
      console.log("    });");
      console.log('    await Search.index("posts", posts);');
      console.log('    const results = await Search.search("posts", "hello world");');
      console.log("");
      console.log("  Run MeiliSearch:");
      console.log("    docker run -p 7700:7700 getmeili/meilisearch:latest");
    });
}
