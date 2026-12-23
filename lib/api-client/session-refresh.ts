const REFRESH_LOCK_NAME = "doctor-tracker-token-refresh";
const LAST_REFRESH_KEY = "doctor-tracker:last-refresh-at";

let inFlightRefresh: Promise<boolean> | null = null;

/** Serializes refreshes across tabs, because refresh tokens rotate and reuse revokes the session. */
async function withCrossTabLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator === "undefined" || !navigator.locks) return task();
  return navigator.locks.request(REFRESH_LOCK_NAME, task);
}

interface RefreshOptions {
  refreshUrl: string;
  requestStartedAt: number;
}

async function performRefresh({ refreshUrl, requestStartedAt }: RefreshOptions): Promise<boolean> {
  // Only a timestamp is stored, never a token.
  const lastRefreshAt = Number(globalThis.localStorage?.getItem(LAST_REFRESH_KEY) ?? 0);
  if (lastRefreshAt > requestStartedAt) return true;

  try {
    const response = await fetch(refreshUrl, { method: "POST", credentials: "include" });
    if (response.ok) globalThis.localStorage?.setItem(LAST_REFRESH_KEY, String(Date.now()));
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Refreshes the session once, however many requests are waiting.
 *
 * @remarks Callers that started before the latest successful refresh retry without refreshing again.
 * @returns `true` when the failed request can be retried.
 */
export function refreshSession(options: RefreshOptions): Promise<boolean> {
  inFlightRefresh ??= withCrossTabLock(() => performRefresh(options)).finally(() => {
    inFlightRefresh = null;
  });
  return inFlightRefresh;
}
