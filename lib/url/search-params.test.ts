import { describe, expect, it } from "vitest";

import { buildSearchString, isInvertedRange, parseIsoDate, parsePage, parsePageSize } from "@/lib/url/search-params";

describe("URL parameter sanitizing", () => {
  it.each(["abc", "-3", "0", "1.5", "1e9", null])("falls back to page 1 for %s", (value) => {
    expect(parsePage(value)).toBe(1);
  });

  it("limits page sizes to the offered options", () => {
    expect([parsePageSize("9999"), parsePageSize("50")]).toEqual([10, 50]);
  });

  it.each(["foo", "2026-02-30", "2026-13-01", "26-1-1"])("rejects the invalid date %s", (value) => {
    expect(parseIsoDate(value)).toBeUndefined();
  });

  it("detects an inverted range", () => {
    expect(isInvertedRange("2026-02-02", "2026-02-01")).toBe(true);
  });

  it("returns to page 1 when a filter changes", () => {
    expect(buildSearchString("page=4&limit=20", { search: "kim" })).toBe("limit=20&search=kim");
  });

  it("keeps filters when only the page changes", () => {
    expect(buildSearchString("search=kim", { page: 2 })).toBe("search=kim&page=2");
  });
});
