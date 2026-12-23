import { NextResponse, type NextRequest } from "next/server";

import { APPLICATION_PATHS } from "@/config/application-paths";
import { sanitizeRedirectPath } from "@/lib/url/safe-redirect";

/**
 * Optimistic route protection based on cookie presence.
 *
 * @remarks The portal layout verifies the session with `GET /auth/me`, so tampered or expired
 * cookies never render protected content.
 */
export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const isAuthenticated = request.cookies.has("accessToken") || request.cookies.has("refreshToken");

  if (pathname === APPLICATION_PATHS.login) {
    // After a failed session the stale cookies may linger; never bounce back into a loop.
    const isExpiredNotice = searchParams.get("reason") === "expired";
    if (!isAuthenticated || isExpiredNotice) return NextResponse.next();
    return NextResponse.redirect(new URL(sanitizeRedirectPath(searchParams.get("redirect")), request.url));
  }

  if (!isAuthenticated) {
    const loginUrl = new URL(APPLICATION_PATHS.login, request.url);
    loginUrl.searchParams.set("redirect", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/") return NextResponse.redirect(new URL(APPLICATION_PATHS.dashboard, request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/dashboard/:path*", "/doctors/:path*", "/patients/:path*"],
};
