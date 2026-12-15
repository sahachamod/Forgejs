export const ROLES = ["user", "admin"] as const;
export type Role = (typeof ROLES)[number];

/**
 * Permission strings read as "resource.action"; "*" matches everything.
 * Add roles/permissions here - `requireRole`/`requirePermission` in
 * Http/Middleware/RbacMiddleware.ts check against this.
 */
export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  admin: ["*"],
  user: ["profile.view", "profile.update"],
};

export function roleHasPermission(role: string, permission: string): boolean {
  const permissions = ROLE_PERMISSIONS[role as Role] ?? [];
  return permissions.includes("*") || permissions.includes(permission);
}
