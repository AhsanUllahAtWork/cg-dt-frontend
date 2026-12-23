import { APPLICATION_PATHS } from "@/config/application-paths";

const PLACEHOLDER_ORIGIN = "http://internal.invalid";

/**
 * Rejects open redirects: only same-origin paths starting with a single `/` are allowed.
 *
 * @remarks Backslashes and control characters are refused because browsers normalize them into `//`.
 */
export function sanitizeRedirectPath(value: string | null | undefined): string {
  const isRelativePath = Boolean(value) && /^\/(?!\/)[^\\\u0000-\u001f]*$/.test(value as string);
  if (!isRelativePath) return APPLICATION_PATHS.dashboard;

  const url = new URL(value as string, PLACEHOLDER_ORIGIN);
  const isSameOrigin = url.origin === PLACEHOLDER_ORIGIN && !url.pathname.startsWith("//");
  return isSameOrigin ? `${url.pathname}${url.search}${url.hash}` : APPLICATION_PATHS.dashboard;
}
