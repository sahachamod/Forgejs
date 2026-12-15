export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  passwordHash: string;
}

/**
 * No database driver is configured for this project (--db none), so users
 * are kept in an in-memory Map. This resets on every restart - fine for
 * trying auth out, not for anything real. Re-run `forgejs new` with
 * --db postgres|mysql|sqlite|mongodb for persisted users.
 */
const users = new Map<string, AuthUser>();
let nextId = 1;

export async function findUserByEmail(email: string): Promise<AuthUser | undefined> {
  return [...users.values()].find((u) => u.email === email);
}

export async function findUserById(id: string): Promise<AuthUser | undefined> {
  return users.get(id);
}

export async function createUser(data: { email: string; name?: string; passwordHash: string }): Promise<AuthUser> {
  const id = String(nextId++);
  const user: AuthUser = { id, email: data.email, name: data.name, passwordHash: data.passwordHash };
  users.set(id, user);
  return user;
}
