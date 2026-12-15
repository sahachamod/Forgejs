/** @param {import("knex").Knex} knex */
exports.up = function up(knex) {
  return knex.schema.createTable("audit_logs", (table) => {
    table.increments("id").primary();
    table.string("actor_id");
    table.string("actor_email");
    table.string("action").notNullable();
    table.string("target_type");
    table.string("target_id");
    table.json("metadata");
    table.string("ip");
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
};

/** @param {import("knex").Knex} knex */
exports.down = function down(knex) {
  return knex.schema.dropTableIfExists("audit_logs");
};
