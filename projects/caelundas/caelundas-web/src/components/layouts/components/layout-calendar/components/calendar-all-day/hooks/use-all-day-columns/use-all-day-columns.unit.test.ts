import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useAllDayColumns } from "./use-all-day-columns";

const OPTIONS = {
  days: [new Date("2026-03-03T00:00:00Z")],
  groupColors: undefined,
  timeZone: "UTC",
};

describe(useAllDayColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAllDayColumns(OPTIONS));

    expect(result.current).toStrictEqual({
      columns: [
        {
          day: "2026-03-03",
          groups: [],
          place: "a2026-03-03",
          time: Date.parse("2026-03-03T00:00:00Z"),
        },
      ],
    });
  });
});
