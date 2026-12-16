import { Knex } from "knex";

export interface UserRow {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "admin" | "user";
  created_at: Date;
  updated_at: Date;
}

export class User {
  static tableName = "users";

  static query(knex: Knex) {
    return knex<UserRow>(User.tableName);
  }

  static async findById(knex: Knex, id: number): Promise<UserRow | undefined> {
    return User.query(knex).where({ id }).first();
  }

  static async findByEmail(knex: Knex, email: string): Promise<UserRow | undefined> {
    return User.query(knex).where({ email }).first();
  }

  static async create(
    knex: Knex,
    data: Pick<UserRow, "name" | "email" | "password"> & { role?: UserRow["role"] }
  ): Promise<UserRow> {
    const [user] = await User.query(knex)
      .insert({ ...data, role: data.role ?? "user" })
      .returning("*");
    return user;
  }

  static async update(
    knex: Knex,
    id: number,
    data: Partial<Pick<UserRow, "name" | "email" | "password" | "role">>
  ): Promise<UserRow | undefined> {
    const [user] = await User.query(knex)
      .where({ id })
      .update({ ...data, updated_at: new Date() })
      .returning("*");
    return user;
  }

  static async delete(knex: Knex, id: number): Promise<boolean> {
    const count = await User.query(knex).where({ id }).del();
    return count > 0;
  }
}
