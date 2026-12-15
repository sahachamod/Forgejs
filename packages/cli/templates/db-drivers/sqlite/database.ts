import KnexBuilder, { type Knex } from "knex";

/**
 * SQL driver: SQLite via Knex. Zero external server required - great for
 * local dev and small deployments. The same `db` query builder is reused
 * by every model in src/app/Models (see `forgejs make:model`).
 */
export const db: Knex = KnexBuilder({
  client: "better-sqlite3",
  connection: {
    filename: process.env.DATABASE_URL ?? "./__APP_NAME__.sqlite3",
  },
  useNullAsDefault: true,
});

export async function connectDatabase(): Promise<void> {
  await db.raw("select 1");
}

export async function disconnectDatabase(): Promise<void> {
  await db.destroy();
}
