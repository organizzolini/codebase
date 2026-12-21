import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useWeekNumber } from "./use-week-number";

describe(useWeekNumber, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useWeekNumber());

    expect(result.current).toStrictEqual({
      getWeekNumber: expect.any(Function),
    });
  });

  it("numbers the week of a Sunday", () => {
    const { result } = renderHook(() => useWeekNumber());

    expect(result.current.getWeekNumber("2026-03-08")).toBe(11);
    expect(result.current.getWeekNumber("2026-12-27")).toBe(53);
    expect(result.current.getWeekNumber("2027-01-03")).toBe(1);
  });

  it("keeps its member the same across renders", () => {
    const { rerender, result } = renderHook(() => useWeekNumber());
    const first = result.current;

    rerender();

    expect(result.current.getWeekNumber).toBe(first.getWeekNumber);
  });
});
