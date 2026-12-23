import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { apiClient, onSessionExpired } from "@/lib/api-client/fetch-client";

const server = setupServer();
let refreshCalls = 0;
let isTokenFresh = false;

const expired = () =>
  HttpResponse.json({ success: false, error: { code: "TOKEN_EXPIRED", message: "expired" } }, { status: 401 });

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());
beforeEach(() => {
  refreshCalls = 0;
  isTokenFresh = false;
  server.use(
    http.get("*/api/v1/things/:id", ({ params }) =>
      isTokenFresh ? HttpResponse.json({ success: true, message: "OK", data: params.id }) : expired()
    )
  );
});

const handleRefresh = (status: number) =>
  http.post("*/api/v1/auth/refresh", () => {
    refreshCalls += 1;
    isTokenFresh = status === 200;
    return HttpResponse.json({ success: status === 200 }, { status });
  });

describe("silent token refresh", () => {
  it("queues concurrent failures behind a single refresh and retries them all", async () => {
    server.use(handleRefresh(200));

    const results = await Promise.all(["a", "b", "c"].map((id) => apiClient.get<string>(`/things/${id}`)));

    expect([results, refreshCalls]).toEqual([["a", "b", "c"], 1]);
  });

  it("signals an expired session when the refresh fails", async () => {
    server.use(handleRefresh(401));
    const listener = vi.fn();
    const unsubscribe = onSessionExpired(listener);

    await expect(apiClient.get("/things/a")).rejects.toMatchObject({ status: 401 });
    unsubscribe();

    expect(listener).toHaveBeenCalledOnce();
  });
});
