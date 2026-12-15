import KnexBuilder, { type Knex } from "knex";

/**
 * SQL driver: PostgreSQL via Knex. The same `db` query builder is reused
 * by every model in src/app/Models (see `forgejs make:model`).
 */
export const db: Knex = KnexBuilder({
  client: "pg",
  connection: process.env.DATABASE_URL ?? {
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER ?? "postgres",
    password: process.env.DB_PASSWORD ?? "postgres",
    database: process.env.DB_NAME ?? "__APP_NAME__",
  },
  pool: { min: 0, max: 10 },
});

export async function connectDatabase(): Promise<void> {
  await db.raw("select 1");
}

export async function disconnectDatabase(): Promise<void> {
  await db.destroy();
}
