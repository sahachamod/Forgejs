import cors from "@fastify/cors";
import type { FastifyInstance } from "fastify";

const isProduction = (process.env.NODE_ENV ?? "development") === "production";

if (isProduction && !process.env.CORS_ORIGIN) {
  throw new Error("CORS_ORIGIN must be set in production (comma-separated allowed origins) - it has no safe default.");
}

/**
 * CORS_ORIGIN is a comma-separated allowlist (e.g. "https://app.example.com,https://admin.example.com").
 * Defaults to the Vite dev server in development only - reflecting every Origin ("origin: true")
 * would let any page on the internet read a logged-in user's responses from their browser.
 */
const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173").split(",").map((origin) => origin.trim());

export async function registerCors(fastify: FastifyInstance) {
  await fastify.register(cors, { origin: allowedOrigins, credentials: true });
}
