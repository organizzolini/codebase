import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useAllDay } from "./use-all-day";

describe(useAllDay, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAllDay());

    expect(result.current).toStrictEqual({
      formatAllDayLabel: expect.anything(),
      getAllDayRecords: expect.anything(),
      getFittingCount: expect.anything(),
      getNextAllDayMode: expect.anything(),
      partitionGroups: expect.anything(),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useAllDay());
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });
});
