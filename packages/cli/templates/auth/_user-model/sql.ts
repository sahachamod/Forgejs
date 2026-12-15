import { db } from "../../config/database.js";

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  passwordHash: string;
}

const table = "users";

interface UserRow {
  id: number;
  email: string;
  name: string | null;
  password_hash: string;
}

function mapRow(row: UserRow | undefined): AuthUser | undefined {
  if (!row) return undefined;
  return { id: String(row.id), email: row.email, name: row.name ?? undefined, passwordHash: row.password_hash };
}

export async function findUserByEmail(email: string): Promise<AuthUser | undefined> {
  return mapRow(await db<UserRow>(table).where({ email }).first());
}

export async function findUserById(id: string): Promise<AuthUser | undefined> {
  return mapRow(await db<UserRow>(table).where({ id: Number(id) }).first());
}

export async function createUser(data: { email: string; name?: string; passwordHash: string }): Promise<AuthUser> {
  const [row] = await db<UserRow>(table)
    .insert({ email: data.email, name: data.name ?? null, password_hash: data.passwordHash })
    .returning("*");
  return mapRow(row)!;
}
