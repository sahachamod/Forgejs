import { db } from "../../config/database.js";

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  passwordHash: string;
  role: string;
}

const table = "users";

interface UserRow {
  id: number;
  email: string;
  name: string | null;
  password_hash: string;
  role: string;
}

function mapRow(row: UserRow | undefined): AuthUser | undefined {
  if (!row) return undefined;
  return { id: String(row.id), email: row.email, name: row.name ?? undefined, passwordHash: row.password_hash, role: row.role };
}

export async function findUserByEmail(email: string): Promise<AuthUser | undefined> {
  return mapRow(await db<UserRow>(table).where({ email }).first());
}

export async function findUserById(id: string): Promise<AuthUser | undefined> {
  return mapRow(await db<UserRow>(table).where({ id: Number(id) }).first());
}

export async function createUser(data: { email: string; name?: string; passwordHash: string }): Promise<AuthUser> {
  // Role always defaults to "user" here - there's no self-service way to sign up as
  // anything else. Grant elevated roles with `forgejs user:role <email> <role>`.
  const [row] = await db<UserRow>(table)
    .insert({ email: data.email, name: data.name ?? null, password_hash: data.passwordHash, role: "user" })
    .returning("*");
  return mapRow(row)!;
}

export async function setUserRole(id: string, role: string): Promise<void> {
  await db<UserRow>(table).where({ id: Number(id) }).update({ role });
}
