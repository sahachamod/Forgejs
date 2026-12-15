import type { FastifyInstance } from "fastify";
import authController from "../app/Http/Controllers/Auth/AuthController.js";
import { authMiddleware } from "../app/Http/Middleware/AuthMiddleware.js";
import { requireRole } from "../app/Http/Middleware/RbacMiddleware.js";
import { RegisterRequest } from "../app/Http/Requests/Auth/RegisterRequest.js";
import { LoginRequest } from "../app/Http/Requests/Auth/LoginRequest.js";

export default async function authRoutes(fastify: FastifyInstance) {
  // Only /refresh and /logout touch the refresh cookie, so only they need a CSRF token.
  fastify.get("/csrf", authController.csrfToken.bind(authController));

  fastify.post("/register", { schema: RegisterRequest }, authController.register.bind(authController));
  fastify.post("/login", { schema: LoginRequest }, authController.login.bind(authController));
  fastify.post("/refresh", { onRequest: fastify.csrfProtection }, authController.refresh.bind(authController));
  fastify.post("/logout", { onRequest: fastify.csrfProtection }, authController.logout.bind(authController));
  fastify.get("/me", { onRequest: authMiddleware }, authController.me.bind(authController));

  // Example RBAC-protected route - grant the "admin" role with `forgejs user:role <email> admin`.
  fastify.get("/admin/ping", { onRequest: [authMiddleware, requireRole("admin")] }, authController.adminPing.bind(authController));
}
