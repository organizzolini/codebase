import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarDays } from "./use-calendar-days";

describe(useCalendarDays, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarDays());

    expect(result.current).toStrictEqual({
      formatCalendarDate: expect.anything(),
      getZonedMidnight: expect.anything(),
      isWholeMonth: expect.anything(),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useCalendarDays());
    const first = result.current;

    rerender();

    expect(result.current.formatCalendarDate).toBe(first.formatCalendarDate);
    expect(result.current.getZonedMidnight).toBe(first.getZonedMidnight);
    expect(result.current.isWholeMonth).toBe(first.isWholeMonth);
  });

  describe("getZonedMidnight", () => {
    it("is the instant a day begins in the zone, not in UTC", () => {
      const { getZonedMidnight } = renderHook(() => useCalendarDays()).result
        .current;

      expect(
        getZonedMidnight("2026-01-15", "America/New_York").toISOString(),
      ).toBe("2026-01-15T05:00:00.000Z");
      expect(getZonedMidnight("2026-01-15", "UTC").toISOString()).toBe(
        "2026-01-15T00:00:00.000Z",
      );
    });
  });

  describe("isWholeMonth", () => {
    it("is true for the first to the last day of a month", () => {
      const { isWholeMonth } = renderHook(() => useCalendarDays()).result
        .current;

      expect(isWholeMonth("2026-02-01", "2026-02-28")).toBe(true);
      expect(isWholeMonth("2026-02-01", "2026-02-27")).toBe(false);
      expect(isWholeMonth("2026-02-02", "2026-02-28")).toBe(false);
    });
  });
});
