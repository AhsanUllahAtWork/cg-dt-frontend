import { http, HttpResponse } from "msw";

import { loginSchema } from "@/features/auth/schemas/login-schema";
import { createId, getDatabase, type MockDatabase } from "@/mocks/db";
import { failure, parseBody, protectedResolver, readCookie, success } from "@/mocks/http-utils";

const REFRESH_TTL_SECONDS = 60 * 60 * 24 * 7;
const COOKIE_FLAGS = "Path=/; HttpOnly; SameSite=Lax";

/**
 * Issues a rotated token pair as HTTP-only cookies.
 *
 * @remarks The access cookie lives as long as the refresh cookie, so an expired token still reaches
 * the server and is reported as `TOKEN_EXPIRED` rather than as missing.
 */
function withSession(response: HttpResponse<never> | Response, database: MockDatabase) {
  const tokenId = (database.refreshTokenId = createId());
  const expiresAt = Date.now() + database.accessTtlSeconds * 1000;
  const cookies = [`accessToken=access.${expiresAt}.${tokenId}`, `refreshToken=${tokenId}`];
  for (const cookie of cookies) {
    response.headers.append("Set-Cookie", `${cookie}; Max-Age=${REFRESH_TTL_SECONDS}; ${COOKIE_FLAGS}`);
  }
  return response;
}

function withoutSession(response: Response) {
  for (const name of ["accessToken", "refreshToken"]) {
    response.headers.append("Set-Cookie", `${name}=; Max-Age=0; ${COOKIE_FLAGS}`);
  }
  return response;
}

const toProfile = ({ _id, name, email, role }: MockDatabase["admin"]) => ({ _id, name, email, role });

export const authHandlers = [
  http.post("*/api/v1/auth/login", async ({ request }) => {
    const { data, response } = await parseBody(request, loginSchema);
    if (!data) return response;

    const database = getDatabase();
    if (data.email !== database.admin.email || data.password !== database.admin.password) {
      return failure({ status: 401, code: "INVALID_CREDENTIALS", message: "Invalid email or password" });
    }
    return withSession(success({ user: toProfile(database.admin) }), database);
  }),

  http.post("*/api/v1/auth/refresh", ({ request }) => {
    const database = getDatabase();
    const token = readCookie(request, "refreshToken");
    if (!token || token !== database.refreshTokenId) {
      // Reuse of a rotated token revokes the session, as the real API does.
      database.refreshTokenId = null;
      return withoutSession(failure({ status: 401, code: "UNAUTHORIZED", message: "Session revoked" }));
    }
    return withSession(success({ user: toProfile(database.admin) }), database);
  }),

  http.post("*/api/v1/auth/logout", () => {
    getDatabase().refreshTokenId = null;
    return withoutSession(success(null));
  }),

  http.get(
    "*/api/v1/auth/me",
    protectedResolver(() => success({ user: toProfile(getDatabase().admin) }))
  ),
];
