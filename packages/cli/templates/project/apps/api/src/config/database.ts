/**
 * Plug in your database client of choice here (Prisma, Drizzle, Kysely, pg, mysql2, ...)
 * and export it so models in src/app/models can share one connection.
 */
export const databaseConfig = {
  url: process.env.DATABASE_URL ?? "",
};
