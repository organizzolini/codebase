import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarRange } from "./use-calendar-range";

describe(useCalendarRange, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarRange());

    expect(result.current).toStrictEqual({ getRangeDates: expect.anything() });
  });

  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => useCalendarRange());
    const first = result.current.getRangeDates;

    rerender();

    expect(result.current.getRangeDates).toBe(first);
  });

  it("gives the first and last day a range layout shows", () => {
    const { getRangeDates } = renderHook(() => useCalendarRange()).result
      .current;

    expect(
      getRangeDates(new Date("2026-03-04T00:00:00.000Z"), "2026-03-10"),
    ).toStrictEqual({ first: "2026-03-04", last: "2026-03-10" });
  });
});
