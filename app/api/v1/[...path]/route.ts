import { getResponse } from "msw";

import { serverEnvironment } from "@/config/server-environment";
import { handlers } from "@/mocks/handlers/all-handlers";

/**
 * Serves the MSW handlers on the server while `API_MOCKING=true`.
 *
 * @remarks Running them here, not in a service worker, lets the mock set HTTP-only cookies.
 * With mocking off, the rewrite in `next.config.ts` takes precedence over this route.
 */
async function handle(request: Request): Promise<Response> {
  const isMocking = serverEnvironment.isApiMockingEnabled === "true";
  const response = isMocking ? await getResponse(handlers, request) : undefined;
  return (
    response ??
    Response.json({ success: false, error: { code: "NOT_FOUND", message: "Unknown endpoint" } }, { status: 404 })
  );
}

export { handle as DELETE, handle as GET, handle as PATCH, handle as POST };
