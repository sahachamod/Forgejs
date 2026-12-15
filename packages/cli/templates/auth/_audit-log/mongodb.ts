import { mongoose } from "../../config/database.js";

export interface AuditEntry {
  actorId?: string;
  actorEmail?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
}

const auditLogSchema = new mongoose.Schema<AuditEntry>(
  {
    actorId: String,
    actorEmail: String,
    action: { type: String, required: true },
    targetType: String,
    targetId: String,
    metadata: mongoose.Schema.Types.Mixed,
    ip: String,
  },
  { timestamps: true }
);

const AuditLogModel =
  (mongoose.models.AuditLog as mongoose.Model<AuditEntry>) ?? mongoose.model<AuditEntry>("AuditLog", auditLogSchema);

/** Append-only from application code - never updated or deleted. */
export async function recordAuditEntry(entry: AuditEntry): Promise<void> {
  await AuditLogModel.create(entry);
}
