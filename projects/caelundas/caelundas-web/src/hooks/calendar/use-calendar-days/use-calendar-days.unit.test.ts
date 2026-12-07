import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarDays } from "./use-calendar-days";

describe(useCalendarDays, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarDays());

    expect(result.current).toStrictEqual({
      formatCalendarDate: expect.anything(),
      getRangeDates: expect.anything(),
      getZonedMidnight: expect.anything(),
      isDayShown: expect.anything(),
      isWholeMonth: expect.anything(),
      shiftDayRange: expect.anything(),
      toTodayRange: expect.anything(),
    });
  });
});
