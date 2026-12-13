import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useDayRange } from "./use-day-range";

describe(useDayRange, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDayRange());

    expect(result.current).toStrictEqual({ getDayRange: expect.any(Function) });
  });

  it("keeps its function across a rerender", () => {
    const { rerender, result } = renderHook(() => useDayRange());
    const first = result.current.getDayRange;

    rerender();

    expect(result.current.getDayRange).toBe(first);
  });

  it("ranges one day when no last day is given", () => {
    const { result } = renderHook(() => useDayRange());

    expect(result.current.getDayRange("2026-03-01", "UTC")).toStrictEqual({
      from: "2026-03-01",
      through: "2026-03-02",
      timeZone: "UTC",
    });
  });

  it("ranges through the day after a last day", () => {
    const { result } = renderHook(() => useDayRange());

    expect(
      result.current.getDayRange("2026-02-27", "UTC", "2026-02-28"),
    ).toStrictEqual({
      from: "2026-02-27",
      through: "2026-03-01",
      timeZone: "UTC",
    });
  });
});
