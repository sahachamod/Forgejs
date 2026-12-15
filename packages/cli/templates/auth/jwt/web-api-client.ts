/**
 * Minimal client for the JWT auth API. The access token is kept in memory
 * only (never localStorage - that's readable by any injected script). The
 * refresh token lives in an httpOnly cookie the browser sends automatically
 * to /api/auth/refresh, which is why that call needs `credentials: "include"`
 * and a CSRF token.
 *
 * AuthUser comes from the API's own contracts (via the "@api/*" alias), not a
 * locally redeclared copy - see apps/api/src/types/contracts.ts.
 */
import type { AuthUser, ApiResult } from "@api/types/contracts.js";

export type { AuthUser };

let accessToken: string | null = null;
let csrfToken: string | null = null;

async function getCsrfToken(): Promise<string> {
  if (csrfToken) return csrfToken;
  const res = await fetch("/api/auth/csrf", { credentials: "include" });
  const { csrfToken: token } = await res.json();
  csrfToken = token;
  return token;
}

async function parseAuthResponse(res: Response): Promise<ApiResult<AuthUser>> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { message: body.message ?? "Something went wrong" };
  }
  accessToken = body.data?.accessToken ?? null;
  return { data: body.data?.user };
}

export async function register(email: string, password: string, name?: string): Promise<ApiResult<AuthUser>> {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name }),
  });
  return parseAuthResponse(res);
}

export async function login(email: string, password: string): Promise<ApiResult<AuthUser>> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return parseAuthResponse(res);
}

export async function refresh(): Promise<AuthUser | null> {
  const token = await getCsrfToken();
  const res = await fetch("/api/auth/refresh", {
    method: "POST",
    credentials: "include",
    headers: { "x-csrf-token": token },
  });
  if (!res.ok) {
    accessToken = null;
    return null;
  }
  const body = await res.json();
  accessToken = body.data?.accessToken ?? null;
  return body.data?.user ?? null;
}

export async function logout(): Promise<void> {
  const token = await getCsrfToken();
  await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
    headers: { "x-csrf-token": token },
  });
  accessToken = null;
}

export async function me(): Promise<AuthUser | null> {
  if (!accessToken) return null;
  const res = await fetch("/api/auth/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  const { data } = await res.json();
  return data;
}

export function ssoLoginUrl(): string {
  return "/api/auth/oidc/login";
}

/**
 * Call on mount from the SignIn page: after a successful /api/auth/oidc/callback
 * redirect, the access token arrives in the URL fragment (never sent to any server,
 * only readable by this page's own JS) rather than a JSON response. Picks it up into
 * memory and scrubs it from the visible URL/history. Returns true if it found one.
 */
export function completeSsoLogin(): boolean {
  if (!location.hash.startsWith("#access_token=")) return false;
  accessToken = decodeURIComponent(location.hash.slice("#access_token=".length));
  history.replaceState(null, "", location.pathname + location.search);
  return true;
}
