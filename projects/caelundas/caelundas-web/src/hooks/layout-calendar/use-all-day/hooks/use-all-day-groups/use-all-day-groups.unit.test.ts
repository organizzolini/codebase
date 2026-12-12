import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useAllDayGroups } from "./use-all-day-groups";

describe(useAllDayGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAllDayGroups());

    expect(result.current).toStrictEqual({
      getAllDayRecords: expect.any(Function),
      partitionGroups: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useAllDayGroups());
    const first = result.current;

    rerender();

    expect(result.current.getAllDayRecords).toBe(first.getAllDayRecords);
    expect(result.current.partitionGroups).toBe(first.partitionGroups);
  });
});
