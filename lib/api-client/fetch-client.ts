import { environment } from "@/config/environment";
import { ApiError } from "@/lib/api-client/api-error";
import { refreshSession } from "@/lib/api-client/session-refresh";
import type { ErrorEnvelope, Paginated, SuccessEnvelope } from "@/types/api";

export type QueryParams = Record<string, string | number | boolean | undefined>;

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  params?: QueryParams;
  body?: unknown;
  signal?: AbortSignal;
}

type SessionExpiredListener = () => void;

let sessionExpiredListener: SessionExpiredListener | null = null;

/** Registers the single handler that signs the user out when the session cannot be recovered. */
export function onSessionExpired(listener: SessionExpiredListener): () => void {
  sessionExpiredListener = listener;
  return () => {
    if (sessionExpiredListener === listener) sessionExpiredListener = null;
  };
}

function buildUrl(path: string, params: QueryParams = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const query = search.toString();
  return `${environment.apiBaseUrl}${path}${query ? `?${query}` : ""}`;
}

async function send(path: string, { method = "GET", params, body, signal }: RequestOptions): Promise<Response> {
  try {
    return await fetch(buildUrl(path, params), {
      method,
      signal,
      credentials: "include",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError({ status: 0, code: "NETWORK_ERROR", message: "Network request failed" });
  }
}

async function parse<T>(response: Response): Promise<SuccessEnvelope<T>> {
  const payload = (await response.json().catch(() => null)) as SuccessEnvelope<T> | ErrorEnvelope | null;
  if (response.ok && payload?.success) return payload;

  const failure = payload && !payload.success ? payload.error : undefined;
  throw new ApiError({
    status: response.status,
    code: failure?.code ?? "UNKNOWN_ERROR",
    message: failure?.message ?? response.statusText,
    details: failure?.details,
  });
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<SuccessEnvelope<T>> {
  const requestStartedAt = Date.now();
  // Login and logout answer 401 for their own reasons; they must not trigger refresh or sign-out.
  const isSessionEndpoint = path === "/auth/login" || path === "/auth/logout";

  try {
    return await parse<T>(await send(path, options));
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || isSessionEndpoint) throw error;

    if (error.code === "TOKEN_EXPIRED") {
      const refreshUrl = buildUrl("/auth/refresh");
      if (await refreshSession({ refreshUrl, requestStartedAt })) {
        return parse<T>(await send(path, options));
      }
    }
    sessionExpiredListener?.();
    throw error;
  }
}

/** Typed client for the Express REST API; unwraps the standard response envelope. */
export const apiClient = {
  async get<T>(path: string, options: Pick<RequestOptions, "params" | "signal"> = {}): Promise<T> {
    return (await request<T>(path, options)).data;
  },
  async getPage<T>(path: string, options: Pick<RequestOptions, "params" | "signal"> = {}): Promise<Paginated<T>> {
    const envelope = await request<T[]>(path, options);
    const fallbackMeta = { page: 1, limit: envelope.data.length, total: envelope.data.length, totalPages: 1 };
    return { items: envelope.data, meta: envelope.meta ?? fallbackMeta };
  },
  async post<T>(path: string, body?: unknown): Promise<T> {
    return (await request<T>(path, { method: "POST", body })).data;
  },
  async patch<T>(path: string, body: unknown): Promise<T> {
    return (await request<T>(path, { method: "PATCH", body })).data;
  },
  async delete<T>(path: string, options: Pick<RequestOptions, "params"> = {}): Promise<T> {
    return (await request<T>(path, { ...options, method: "DELETE" })).data;
  },
};
