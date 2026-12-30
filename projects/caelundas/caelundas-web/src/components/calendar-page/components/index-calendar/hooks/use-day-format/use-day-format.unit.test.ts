import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useDayFormat } from "./use-day-format";

describe(useDayFormat, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDayFormat());

    expect(result.current).toStrictEqual({
      formatDayHeading: expect.any(Function),
      formatDayName: expect.any(Function),
    });
  });

  it("names a day in full from its heading, in the zone given", () => {
    const { formatDayHeading, formatDayName } = renderHook(() => useDayFormat())
      .result.current;
    const day = new Date("2026-07-01T03:00:00.000Z");

    expect(formatDayHeading(day, "America/New_York")).toBe("Tue 30");
    expect(formatDayName(day, "America/New_York")).toBe("Tue 30, June 2026");
  });
});
