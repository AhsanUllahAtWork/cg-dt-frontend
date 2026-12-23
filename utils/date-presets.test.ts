import { describe, expect, it } from "vitest";

import { findDatePreset, resolveDatePreset } from "@/utils/date-presets";

describe("date presets", () => {
  it.each([
    ["7d", "2026-12-17"],
    ["thisWeek", "2026-12-21"],
    ["thisMonth", "2026-12-01"],
    ["4m", "2026-08-24"],
    ["6m", "2026-06-24"],
    ["thisYear", "2026-01-01"],
  ] as const)("starts %s on %s", (preset, from) => {
    expect(resolveDatePreset(preset, "2026-12-23")).toEqual({ from, to: "2026-12-23" });
  });

  it("covers the whole previous month across a year boundary", () => {
    expect(resolveDatePreset("lastMonth", "2027-01-15")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
  });

  it("clamps to shorter months", () => {
    expect(resolveDatePreset("4m", "2026-06-30").from).toBe("2026-03-01");
  });

  it("recognises a range that matches a preset", () => {
    expect(findDatePreset({ from: "2026-12-01", to: "2026-12-23" }, "2026-12-23")).toBe("thisMonth");
  });
});
