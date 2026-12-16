import { Knex } from "knex";
import { UserFactory } from "../factories/UserFactory";

export async function seed(knex: Knex): Promise<void> {
  // Clear existing entries
  await knex("users").del();

  // Create an admin user
  const admin = await UserFactory.make({ name: "Admin", email: "admin@example.com", role: "admin" });
  await knex("users").insert(admin);

  // Create 10 regular users
  const users = await UserFactory.makeMany(10);
  await knex("users").insert(users);

  console.log("Seeded 11 users (1 admin + 10 regular)");
}
