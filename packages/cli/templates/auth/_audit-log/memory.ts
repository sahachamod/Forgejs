import fs from "node:fs/promises";
import path from "node:path";

export interface AuditEntry {
  actorId?: string;
  actorEmail?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
}

const AUDIT_FILE = path.join(process.cwd(), "storage", "audit.log");

/**
 * No database driver is configured, so audit entries are appended to a local
 * JSONL file instead of a queryable table - fine to try out, not
 * tamper-evident or queryable enough for real compliance use. Re-run
 * `forgejs new` with a real DB driver for a proper audit_logs table.
 */
export async function recordAuditEntry(entry: AuditEntry): Promise<void> {
  await fs.mkdir(path.dirname(AUDIT_FILE), { recursive: true });
  await fs.appendFile(AUDIT_FILE, `${JSON.stringify({ ...entry, at: new Date().toISOString() })}\n`);
}
