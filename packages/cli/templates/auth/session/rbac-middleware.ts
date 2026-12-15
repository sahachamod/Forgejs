import type { FastifyRequest, FastifyReply } from "fastify";
import { findUserById } from "../../Models/User.js";
import { roleHasPermission } from "../../../config/rbac.js";
import { AuditLogger } from "../../Services/AuditLogger.js";

/**
 * Chain after authMiddleware: `onRequest: [authMiddleware, requireRole("admin")]`.
 * Re-fetches the user from the DB, so a role change or revocation takes effect
 * on the very next request, not whenever the session happens to expire.
 */
export function requireRole(role: string) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const userId = request.session.get("userId") as string | undefined;
    const user = userId ? await findUserById(userId) : undefined;
    if (!user || user.role !== role) {
      AuditLogger.record({ actorId: userId, action: "access_denied", metadata: { requiredRole: role } });
      return reply.code(403).send({ message: "Forbidden" });
    }
  };
}

export function requirePermission(permission: string) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const userId = request.session.get("userId") as string | undefined;
    const user = userId ? await findUserById(userId) : undefined;
    if (!user || !roleHasPermission(user.role, permission)) {
      AuditLogger.record({ actorId: userId, action: "access_denied", metadata: { requiredPermission: permission } });
      return reply.code(403).send({ message: "Forbidden" });
    }
  };
}
