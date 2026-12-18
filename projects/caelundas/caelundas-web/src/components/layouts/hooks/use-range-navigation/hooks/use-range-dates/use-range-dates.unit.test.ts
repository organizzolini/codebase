import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRangeDates } from "./use-range-dates";

describe(useRangeDates, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRangeDates());

    expect(result.current).toStrictEqual({ getRangeDates: expect.anything() });
  });

  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => useRangeDates());
    const first = result.current.getRangeDates;

    rerender();

    expect(result.current.getRangeDates).toBe(first);
  });

  it("gives the first and last day a range layout shows", () => {
    const { getRangeDates } = renderHook(() => useRangeDates()).result.current;

    expect(
      getRangeDates(new Date("2026-03-04T00:00:00.000Z"), "2026-03-10"),
    ).toStrictEqual({ first: "2026-03-04", last: "2026-03-10" });
  });
});
