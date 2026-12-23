import { HttpResponse, type HttpResponseResolver } from "msw";
import { z } from "zod";

import { getDatabase } from "@/mocks/db";

interface FailureOptions {
  status: number;
  code: string;
  message: string;
  details?: unknown;
}

export function success<T>(data: T, { status = 200, meta }: { status?: number; meta?: unknown } = {}) {
  return HttpResponse.json({ success: true, message: "OK", data, meta }, { status });
}

export function failure({ status, code, message, details }: FailureOptions) {
  return HttpResponse.json({ success: false, error: { code, message, details } }, { status });
}

export const notFound = (message: string) => failure({ status: 404, code: "NOT_FOUND", message });

export function readCookie(request: Request, name: string): string | undefined {
  const pairs = (request.headers.get("cookie") ?? "").split(";").map((pair) => pair.trim().split("="));
  return pairs.find(([key]) => key === name)?.[1];
}

/** Runs the resolver only for a valid access token, mirroring the API's `requireAuth`. */
export function protectedResolver(resolver: HttpResponseResolver): HttpResponseResolver {
  return (info) => {
    const [kind, expiresAt, tokenId] = readCookie(info.request, "accessToken")?.split(".") ?? [];
    if (kind !== "access" || tokenId !== getDatabase().refreshTokenId) {
      return failure({ status: 401, code: "UNAUTHORIZED", message: "Authentication required" });
    }
    if (Number(expiresAt) <= Date.now()) {
      return failure({ status: 401, code: "TOKEN_EXPIRED", message: "Access token expired" });
    }
    return resolver(info);
  };
}

/** Parses a JSON body against a schema, answering `400` with field details when invalid. */
export async function parseBody<T>(request: Request, schema: z.ZodType<T>) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (parsed.success) return { data: parsed.data, response: null };

  const details = parsed.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }));
  return {
    data: null,
    response: failure({ status: 400, code: "VALIDATION_ERROR", message: "Invalid input", details }),
  };
}
