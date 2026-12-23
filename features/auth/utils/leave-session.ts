import { APPLICATION_PATHS } from "@/config/application-paths";
import { clearSectionQueries } from "@/lib/section-memory";
import type { SessionEndReason } from "@/services/auth/session-channel";

/**
 * Loads the login page with a full navigation, discarding every cached query and preserved route.
 *
 * @remarks `reason=expired` also tells `proxy.ts` not to bounce a visitor with stale cookies back.
 */
export function leaveSession(reason: SessionEndReason): void {
  clearSectionQueries();
  const query = new URLSearchParams();
  if (reason === "expired") {
    query.set("reason", "expired");
    query.set("redirect", `${window.location.pathname}${window.location.search}`);
  }
  const search = query.toString();
  window.location.replace(`${APPLICATION_PATHS.login}${search ? `?${search}` : ""}`);
}
