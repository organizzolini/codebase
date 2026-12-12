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
});
