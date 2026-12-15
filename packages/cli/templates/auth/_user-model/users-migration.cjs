/** @param {import("knex").Knex} knex */
exports.up = function up(knex) {
  return knex.schema.createTable("users", (table) => {
    table.increments("id").primary();
    table.string("email").notNullable().unique();
    table.string("name");
    table.string("password_hash").notNullable();
    table.string("role").notNullable().defaultTo("user");
    table.timestamps(true, true);
  });
};

/** @param {import("knex").Knex} knex */
exports.down = function down(knex) {
  return knex.schema.dropTableIfExists("users");
};
