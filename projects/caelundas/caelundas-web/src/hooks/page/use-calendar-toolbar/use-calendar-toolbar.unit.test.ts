import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarToolbar } from "./use-calendar-toolbar";

describe(useCalendarToolbar, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarToolbar());

    expect(result.current).toStrictEqual({ hasContent: expect.any(Function) });
  });

  it("holds nothing for an absent slot, and something for any other", () => {
    const { hasContent } = renderHook(() => useCalendarToolbar()).result
      .current;

    expect(hasContent(undefined)).toBe(false);
    expect(hasContent(null)).toBe(false);
    expect(hasContent("filters")).toBe(true);
    expect(hasContent(0)).toBe(true);
  });
});
