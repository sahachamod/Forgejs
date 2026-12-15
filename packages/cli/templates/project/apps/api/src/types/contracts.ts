/**
 * Single source of truth for DTOs shared across the network boundary. The
 * web app imports these via the "@api/*" alias (see apps/web/tsconfig.json
 * and vite.config.ts) instead of redeclaring its own copies, so the two
 * sides can't silently drift apart.
 */
export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  role: string;
}

export interface ApiResult<T> {
  data?: T;
  message?: string;
}
