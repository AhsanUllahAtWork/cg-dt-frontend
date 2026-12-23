import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { clearSectionQueries, rememberSectionQuery, useSectionHref } from "@/lib/section-memory";

afterEach(() => window.sessionStorage.clear());

describe("section memory", () => {
  it("adds the remembered filters to that section's link only", () => {
    const { result } = renderHook(() => useSectionHref());

    act(() => rememberSectionQuery("/doctors", "specialization=Cardiology"));

    expect(result.current("/doctors")).toBe("/doctors?specialization=Cardiology");
    expect(result.current("/patients")).toBe("/patients");
  });

  it("forgets every section when cleared", () => {
    const { result } = renderHook(() => useSectionHref());
    act(() => rememberSectionQuery("/doctors", "page=2"));

    act(() => clearSectionQueries());

    expect(result.current("/doctors")).toBe("/doctors");
  });
});
