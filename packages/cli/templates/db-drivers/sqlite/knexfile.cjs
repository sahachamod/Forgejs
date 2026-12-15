require("dotenv/config");

module.exports = {
  client: "better-sqlite3",
  connection: {
    filename: process.env.DATABASE_URL ?? "./__APP_NAME__.sqlite3",
  },
  useNullAsDefault: true,
  migrations: { directory: "./src/database/migrations" },
  seeds: { directory: "./src/database/seeders" },
};
