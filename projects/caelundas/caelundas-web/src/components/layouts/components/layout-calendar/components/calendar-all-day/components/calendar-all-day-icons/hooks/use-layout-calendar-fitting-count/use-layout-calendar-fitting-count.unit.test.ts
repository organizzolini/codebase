import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutCalendarFittingCount } from "./use-layout-calendar-fitting-count";

describe(useLayoutCalendarFittingCount, () => {
  it("returns its result", () => {
    const element = document.createElement("div");
    const { result } = renderHook(() =>
      useLayoutCalendarFittingCount({ current: element }, 3),
    );

    expect(result.current).toStrictEqual({ count: expect.any(Number) });
  });

  it("counts every pill when the row has none to measure", () => {
    const element = document.createElement("div");
    const { result } = renderHook(() =>
      useLayoutCalendarFittingCount({ current: element }, 0),
    );

    expect(result.current.count).toBe(0);
  });
});
