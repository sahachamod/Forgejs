require("dotenv/config");

module.exports = {
  client: "mysql2",
  connection: process.env.DATABASE_URL ?? {
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "__APP_NAME__",
  },
  migrations: { directory: "./src/database/migrations" },
  seeds: { directory: "./src/database/seeders" },
};
