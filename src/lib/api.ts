// One small wrapper around fetch for every API call.
// The cookie travels automatically because /api is on the same origin.

type QueryValue = string | number | boolean | undefined | null;

interface ApiOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
}

// An Error that also remembers the HTTP status, so callers can tell a
// 401 (not logged in) from a 500 (server problem).
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// T is the shape of the JSON we expect back, e.g. api<{ user: User }>("/auth/me").
export async function api<T = unknown>(path: string, { method = "GET", body, query }: ApiOptions = {}): Promise<T> {
  let url = `/api${path}`;
  if (query) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
    });
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }

  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.message || "Something went wrong", res.status);
  }
  return data as T;
}

// Read the status from any thrown value (only ApiError has one).
export const statusOf = (e: unknown): number | undefined => (e instanceof ApiError ? e.status : undefined);

// A readable message from any thrown value.
export const messageOf = (e: unknown, fallback = "Something went wrong"): string =>
  e instanceof Error && e.message ? e.message : fallback;
