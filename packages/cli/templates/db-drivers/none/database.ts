/**
 * No database driver was selected when this app was created.
 * Run `forgejs new` again with --db <postgres|mysql|sqlite|mongodb>,
 * or wire up your own client here and export connectDatabase()/db
 * so src/app/Models can use it.
 */
export async function connectDatabase(): Promise<void> {
  // no-op
}

export async function disconnectDatabase(): Promise<void> {
  // no-op
}
