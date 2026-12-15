import type { FastifyRequest, FastifyReply } from "fastify";
import { findUserById } from "../../Models/User.js";
import { roleHasPermission } from "../../../config/rbac.js";
import { AuditLogger } from "../../Services/AuditLogger.js";

/**
 * Chain after authMiddleware: `onRequest: [authMiddleware, requireRole("admin")]`.
 * Re-fetches the user from the DB rather than trusting the JWT payload's claims,
 * so a role change or revocation takes effect immediately, not when the token
 * (which only carries sub/email) expires.
 */
export function requireRole(role: string) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const payload = request.user as { sub: string; email: string };
    const user = await findUserById(payload.sub);
    if (!user || user.role !== role) {
      AuditLogger.record({ actorId: payload.sub, actorEmail: payload.email, action: "access_denied", metadata: { requiredRole: role } });
      return reply.code(403).send({ message: "Forbidden" });
    }
  };
}

export function requirePermission(permission: string) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const payload = request.user as { sub: string; email: string };
    const user = await findUserById(payload.sub);
    if (!user || !roleHasPermission(user.role, permission)) {
      AuditLogger.record({
        actorId: payload.sub,
        actorEmail: payload.email,
        action: "access_denied",
        metadata: { requiredPermission: permission },
      });
      return reply.code(403).send({ message: "Forbidden" });
    }
  };
}
