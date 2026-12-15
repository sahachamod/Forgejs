/**
 * Minimal client for the session-based auth API. The API uses an httpOnly
 * session cookie, so every request needs `credentials: "include"`, and every
 * mutating request (register/login/logout) needs a CSRF token fetched from
 * GET /api/auth/csrf and sent back as the x-csrf-token header.
 *
 * AuthUser comes from the API's own contracts (via the "@api/*" alias), not a
 * locally redeclared copy - see apps/api/src/types/contracts.ts.
 */
import type { AuthUser, ApiResult } from "@api/types/contracts.js";

export type { AuthUser };

let csrfToken: string | null = null;

async function getCsrfToken(): Promise<string> {
  if (csrfToken) return csrfToken;
  const res = await fetch("/api/auth/csrf", { credentials: "include" });
  const { csrfToken: token } = await res.json();
  csrfToken = token;
  return token;
}

async function parse<T>(res: Response): Promise<ApiResult<T>> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { message: body.message ?? "Something went wrong" };
  }
  return { data: body.data };
}

async function withCsrf<T>(path: string, body: unknown): Promise<ApiResult<T>> {
  const token = await getCsrfToken();
  const res = await fetch(path, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", "x-csrf-token": token },
    body: JSON.stringify(body),
  });
  return parse<T>(res);
}

export function register(email: string, password: string, name?: string) {
  return withCsrf<AuthUser>("/api/auth/register", { email, password, name });
}

export function login(email: string, password: string) {
  return withCsrf<AuthUser>("/api/auth/login", { email, password });
}

export function logout() {
  return withCsrf<null>("/api/auth/logout", {});
}

export async function me(): Promise<AuthUser | null> {
  const res = await fetch("/api/auth/me", { credentials: "include" });
  if (!res.ok) return null;
  const { data } = await res.json();
  return data;
}

export function ssoLoginUrl(): string {
  return "/api/auth/oidc/login";
}

/**
 * Nothing to pick up here - the session cookie is already set server-side by the time
 * the browser lands back on the SPA. Kept so SignIn.tsx can call the same function name
 * regardless of which auth strategy's client this is.
 */
export function completeSsoLogin(): boolean {
  return false;
}
