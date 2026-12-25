import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useCalendarDatePicker } from "./use-calendar-date-picker";

// A Tuesday, so weeks, months and years all start before it.
const TODAY = "2026-11-24";

const {
  countRangeDays,
  formatGridCursor,
  formatMonthCursor,
  formatRange,
  getGridCursor,
  getMonthCursor,
  getPeriod,
  getRangeMode,
  getSmallestHint,
  getToday,
  listOfferedModes,
  listPeriodCells,
  listWeekCells,
  resolveMode,
  shiftGridCursor,
  shiftMonthCursor,
  toLocalDate,
  toLocalDay,
} = renderHook(() => useCalendarDatePicker()).result.current;

describe(useCalendarDatePicker, () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarDatePicker());

    expect(result.current).toStrictEqual({
      countRangeDays: expect.any(Function),
      formatGridCursor: expect.any(Function),
      formatMonthCursor: expect.any(Function),
      formatRange: expect.any(Function),
      getGridCursor: expect.any(Function),
      getMonthCursor: expect.any(Function),
      getPeriod: expect.any(Function),
      getRangeMode: expect.any(Function),
      getSmallestHint: expect.any(Function),
      getToday: expect.any(Function),
      listOfferedModes: expect.any(Function),
      listPeriodCells: expect.any(Function),
      listWeekCells: expect.any(Function),
      resolveMode: expect.any(Function),
      shiftGridCursor: expect.any(Function),
      shiftMonthCursor: expect.any(Function),
      toLocalDate: expect.any(Function),
      toLocalDay: expect.any(Function),
    });
  });

  describe("periods and grids", () => {
    it("picks the span of each mode that holds a day", () => {
      expect(getPeriod("week", "2026-11-28")).toStrictEqual({
        from: "2026-11-22",
        to: "2026-11-28",
      });
      expect(getPeriod("month", "2026-02-10")).toStrictEqual({
        from: "2026-02-01",
        to: "2026-02-28",
      });
      expect(getPeriod("year", "2026-05-05")).toStrictEqual({
        from: "2026-01-01",
        to: "2026-12-31",
      });
    });

    it("crosses a year when it shifts a span", () => {
      expect(getPeriod("month", "2026-12-15", 1)).toStrictEqual({
        from: "2027-01-01",
        to: "2027-01-31",
      });
      expect(getPeriod("year", "2026-02-15", -1)).toStrictEqual({
        from: "2025-01-01",
        to: "2025-12-31",
      });
    });

    it("lists twelve months or twelve years", () => {
      const months = listPeriodCells("month", 2026);

      expect(months).toHaveLength(12);
      expect(months[1]).toStrictEqual({
        label: "Feb",
        range: { from: "2026-02-01", to: "2026-02-28" },
      });

      const years = listPeriodCells("year", 2016);

      expect(years).toHaveLength(12);
      expect(years[0]?.label).toBe("2016");
      expect(years[11]?.range.to).toBe("2027-12-31");
    });

    it("opens a grid on the range's year, or the twelve years holding it", () => {
      const range = { from: "2026-11-01", to: "2026-11-30" };

      expect(getGridCursor("month", range)).toBe(2026);
      expect(getGridCursor("year", range)).toBe(2016);
      expect(formatGridCursor("month", 2026)).toBe("2026");
      expect(formatGridCursor("year", 2016)).toBe("2016 – 2027");
      expect(shiftGridCursor("month", 2026, 1)).toBe(2027);
      expect(shiftGridCursor("year", 2016, -1)).toBe(2004);
    });
  });

  describe("ranges as text and dates", () => {
    it("writes one day alone and many with a dash", () => {
      expect(formatRange({ from: TODAY, to: TODAY })).toBe(TODAY);
      expect(formatRange({ from: TODAY, to: "2026-12-23" })).toBe(
        "2026-11-24 – 2026-12-23",
      );
    });

    it("counts both ends", () => {
      expect(countRangeDays({ from: TODAY, to: TODAY })).toBe(1);
      expect(countRangeDays({ from: "2026-01-01", to: "2026-12-31" })).toBe(
        365,
      );
    });

    it("names today's day where the zone is", () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2026-03-01T03:00:00.000Z"));

      expect(getToday("UTC")).toBe("2026-03-01");
      expect(getToday("America/New_York")).toBe("2026-02-28");
    });

    it("reads days as local dates and back", () => {
      expect(toLocalDay(toLocalDate("2026-03-01"))).toBe("2026-03-01");
      expect(toLocalDate("2026-03-01").getMonth()).toBe(2);
    });
  });

  describe("the smallest period", () => {
    it("offers every mode without one", () => {
      expect(listOfferedModes()).toStrictEqual([
        "day",
        "week",
        "month",
        "year",
      ]);
    });

    it("drops the modes smaller than it", () => {
      expect(listOfferedModes("week")).toStrictEqual(["week", "month", "year"]);
      expect(listOfferedModes("month")).toStrictEqual(["month", "year"]);
    });

    it("falls back to the smallest offered mode", () => {
      expect(resolveMode("day", "month")).toBe("month");
      expect(resolveMode("day", "week")).toBe("week");
      expect(resolveMode("year", "month")).toBe("year");
      expect(resolveMode("day")).toBe("day");
    });

    it("says only the smallest period of the start shows of a longer one", () => {
      expect(getSmallestHint("month", "year")).toBe(
        "Only the month of the start is shown.",
      );
      expect(getSmallestHint("week", "month")).toBe(
        "Only the week of the start is shown.",
      );
      expect(getSmallestHint("day", "week")).toBe(
        "Only the day of the start is shown.",
      );
      expect(getSmallestHint("month", "month")).toBeUndefined();
      expect(getSmallestHint(undefined, "year")).toBeUndefined();
    });
  });

  describe("week pills", () => {
    it("lists every week touching the month, Sunday to Saturday", () => {
      const labels = listWeekCells("2026-11-01").map((cell) => cell.label);

      expect(labels).toStrictEqual([
        "Nov 1 – 7",
        "Nov 8 – 14",
        "Nov 15 – 21",
        "Nov 22 – 28",
        "Nov 29 – Dec 5",
      ]);
      expect(listWeekCells("2026-08-01")[0]?.label).toBe("Jul 26 – Aug 1");
    });

    it("names the mode whose span a range is, and the day mode for any other", () => {
      expect(getRangeMode({ from: "2026-12-01", to: "2026-12-31" })).toBe(
        "month",
      );
      expect(getRangeMode({ from: "2026-11-29", to: "2026-12-05" })).toBe(
        "week",
      );
      expect(getRangeMode({ from: "2026-12-04", to: "2026-12-04" })).toBe(
        "day",
      );
      expect(getRangeMode({ from: "2026-01-01", to: "2026-12-31" })).toBe(
        "year",
      );
      expect(getRangeMode({ from: "2026-12-02", to: "2026-12-20" })).toBe(
        "day",
      );
    });

    it("names and moves the month cursor", () => {
      expect(formatMonthCursor("2026-11-01")).toBe("Nov 2026");
      expect(getMonthCursor({ from: "2026-11-29", to: "2026-12-05" })).toBe(
        "2026-11-01",
      );
      expect(shiftMonthCursor("2026-12-01", 1)).toBe("2027-01-01");
      expect(shiftMonthCursor("2026-01-01", -1)).toBe("2025-12-01");
    });
  });
});
