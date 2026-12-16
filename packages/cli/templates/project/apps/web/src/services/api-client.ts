const BASE = import.meta.env.VITE_API_URL || "";

type RequestOptions = {
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

type PaginatedResponse<T> = {
  data: T[];
  meta: { page: number; perPage: number; total: number; lastPage: number };
};

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  opts?: RequestOptions
): Promise<T> {
  const token = localStorage.getItem("token");
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts?.headers,
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: opts?.signal,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw Object.assign(new Error(err.message || res.statusText), {
      status: res.status,
      data: err,
    });
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

function resource<T, CreateDTO = Partial<T>, UpdateDTO = Partial<T>>(base: string) {
  return {
    list: (params?: Record<string, string>, opts?: RequestOptions) => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return request<PaginatedResponse<T>>("GET", base + qs, undefined, opts);
    },
    get: (id: string | number, opts?: RequestOptions) =>
      request<{ data: T }>("GET", `${base}/${id}`, undefined, opts),
    create: (data: CreateDTO, opts?: RequestOptions) =>
      request<{ data: T }>("POST", base, data, opts),
    update: (id: string | number, data: UpdateDTO, opts?: RequestOptions) =>
      request<{ data: T }>("PUT", `${base}/${id}`, data, opts),
    delete: (id: string | number, opts?: RequestOptions) =>
      request<void>("DELETE", `${base}/${id}`, undefined, opts),
  };
}

// ─── Types ──────────────────────────────────────────────
export type User = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
  createdAt: string;
  updatedAt: string;
};

export type Post = {
  id: number;
  title: string;
  content: string;
  status: "draft" | "published";
  userId: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

// ─── Client ─────────────────────────────────────────────
export const api = {
  auth: {
    login: (data: { email: string; password: string }) =>
      request<{ token: string; user: User }>("POST", "/api/v1/auth/login", data),
    register: (data: { name: string; email: string; password: string }) =>
      request<{ token: string; user: User }>("POST", "/api/v1/auth/register", data),
    logout: () => request<void>("POST", "/api/v1/auth/logout"),
    me: () => request<{ data: User }>("GET", "/api/v1/auth/me"),
  },

  users: resource<User>("/api/v1/users"),
  posts: resource<Post>("/api/v1/posts"),
};
