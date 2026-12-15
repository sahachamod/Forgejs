import { recordAuditEntry, type AuditEntry } from "../Models/AuditLog.js";

/**
 * Fire-and-forget by design - an audit write failing never breaks the
 * request that triggered it. For strict compliance needs where a missed
 * audit entry is unacceptable, make this throw/block instead.
 */
export class AuditLogger {
  static record(entry: AuditEntry): void {
    recordAuditEntry(entry).catch((error) => console.error("[audit] failed to record entry", error));
  }
}
