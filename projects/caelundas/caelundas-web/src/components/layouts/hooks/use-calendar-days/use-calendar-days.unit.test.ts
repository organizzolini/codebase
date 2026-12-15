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

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useCalendarDays());
    const first = result.current;

    rerender();

    expect(result.current.formatCalendarDate).toBe(first.formatCalendarDate);
    expect(result.current.getRangeDates).toBe(first.getRangeDates);
    expect(result.current.getZonedMidnight).toBe(first.getZonedMidnight);
    expect(result.current.isDayShown).toBe(first.isDayShown);
    expect(result.current.isWholeMonth).toBe(first.isWholeMonth);
    expect(result.current.shiftDayRange).toBe(first.shiftDayRange);
    expect(result.current.toTodayRange).toBe(first.toTodayRange);
  });

  describe("getRangeDates", () => {
    it("gives the first and last day a range layout shows", () => {
      const { getRangeDates } = renderHook(() => useCalendarDays()).result
        .current;

      expect(
        getRangeDates(new Date("2026-03-04T00:00:00.000Z"), "2026-03-10"),
      ).toStrictEqual({ first: "2026-03-04", last: "2026-03-10" });
    });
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

  describe("isDayShown", () => {
    it("tells a day a layout shows from one it does not", () => {
      const { isDayShown } = renderHook(() => useCalendarDays()).result.current;
      const shown = {
        anchor: new Date("2026-03-04T00:00:00.000Z"),
        layout: "day" as const,
      };

      expect(isDayShown("2026-03-04", shown)).toBe(true);
      expect(isDayShown("2026-03-05", shown)).toBe(false);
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

  describe("shiftDayRange", () => {
    it("steps a whole month to the next or the previous month", () => {
      const { shiftDayRange } = renderHook(() => useCalendarDays()).result
        .current;
      const month = { first: "2026-02-01", last: "2026-02-28" };

      expect(shiftDayRange(month, 1)).toStrictEqual({
        first: "2026-03-01",
        last: "2026-03-31",
      });
      expect(shiftDayRange(month, -1)).toStrictEqual({
        first: "2026-01-01",
        last: "2026-01-31",
      });
    });

    it("steps any other span by its own number of days", () => {
      const { shiftDayRange } = renderHook(() => useCalendarDays()).result
        .current;
      const span = { first: "2026-03-04", last: "2026-03-10" };

      expect(shiftDayRange(span, 1)).toStrictEqual({
        first: "2026-03-11",
        last: "2026-03-17",
      });
      expect(shiftDayRange(span, -1)).toStrictEqual({
        first: "2026-02-25",
        last: "2026-03-03",
      });
    });
  });

  describe("toTodayRange", () => {
    it("is the month of today for a whole month", () => {
      const { toTodayRange } = renderHook(() => useCalendarDays()).result
        .current;

      expect(
        toTodayRange({ first: "2026-02-01", last: "2026-02-28" }, "2026-04-09"),
      ).toStrictEqual({ first: "2026-04-01", last: "2026-04-30" });
    });

    it("is the same number of days from today for any other span", () => {
      const { toTodayRange } = renderHook(() => useCalendarDays()).result
        .current;

      expect(
        toTodayRange({ first: "2026-03-04", last: "2026-03-10" }, "2026-04-09"),
      ).toStrictEqual({ first: "2026-04-09", last: "2026-04-15" });
    });
  });
});
