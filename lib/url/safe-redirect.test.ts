import { describe, expect, it } from "vitest";

import { sanitizeRedirectPath } from "@/lib/url/safe-redirect";

describe("sanitizeRedirectPath", () => {
  it.each([
    "https://evil.test",
    "//evil.test",
    "/\\evil.test",
    "/\t/evil.test",
    "/..//evil.test",
    "javascript:alert(1)",
    "",
    null,
  ])("rejects %s", (value) => {
    expect(sanitizeRedirectPath(value)).toBe("/dashboard");
  });

  it("keeps a relative path with its query", () => {
    expect(sanitizeRedirectPath("/doctors?page=2")).toBe("/doctors?page=2");
  });
});
