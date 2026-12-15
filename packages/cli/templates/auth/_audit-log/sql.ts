import { db } from "../../config/database.js";

export interface AuditEntry {
  actorId?: string;
  actorEmail?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
}

const table = "audit_logs";

/**
 * Append-only from application code - never updated or deleted. Create the
 * table with `forgejs db:migrate` (a migration ships automatically with auth).
 */
export async function recordAuditEntry(entry: AuditEntry): Promise<void> {
  await db(table).insert({
    actor_id: entry.actorId ?? null,
    actor_email: entry.actorEmail ?? null,
    action: entry.action,
    target_type: entry.targetType ?? null,
    target_id: entry.targetId ?? null,
    metadata: entry.metadata ? JSON.stringify(entry.metadata) : null,
    ip: entry.ip ?? null,
  });
}
