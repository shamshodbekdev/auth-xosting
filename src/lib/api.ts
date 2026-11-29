import { API_URL } from "@/lib/config";

/**
 * Minimal API client for the auth front-end.
 *
 * Sessions are cookie based: the gateway answers credential requests with an
 * HttpOnly refresh cookie (never readable from JS) and a short-lived access
 * token in the body, which is kept in memory only.
 */

/** Browser client name sent to auth-service; selects the session cookie. */
export const CLIENT = "customer";

export interface ApiErrorBody {
  error?: { code?: string; message?: string; details?: unknown };
  request_id?: string;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** Field errors from a validation response: `{ email: ["..."] }` */
  get fieldErrors(): Record<string, string[]> {
    if (!this.details || typeof this.details !== "object" || Array.isArray(this.details)) return {};
    const out: Record<string, string[]> = {};
    for (const [field, value] of Object.entries(this.details as Record<string, unknown>)) {
      out[field] = (Array.isArray(value) ? value : [value]).map(String);
    }
    return out;
  }
}

/** The request never reached the API (offline, DNS, CORS, gateway down) */
export class NetworkError extends Error {
  constructor() {
    super("network_error");
    this.name = "NetworkError";
  }
}

export async function apiRequest<T>(path: string, init: { method?: string; body?: unknown; token?: string } = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: init.method ?? "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new NetworkError();
  }

  const text = await response.text();
  const data = text ? safeJson(text) : null;
  if (!response.ok) {
    const body = (data ?? {}) as ApiErrorBody;
    throw new ApiError(
      response.status,
      body.error?.code ?? "error",
      body.error?.message ?? response.statusText,
      body.error?.details
    );
  }
  return data as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
