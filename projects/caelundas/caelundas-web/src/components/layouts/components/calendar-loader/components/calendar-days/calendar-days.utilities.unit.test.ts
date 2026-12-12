import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarDays } from "../../../week/components/calendar-all-day/hooks/use-calendar-days/use-calendar-days";

import { getLayoutDays, parseCalendarDate } from "./calendar-days.utilities";

const {
  getRangeDates,
  getZonedMidnight,
  isDayShown,
  isWholeMonth,
  shiftDayRange,
  toTodayRange,
} = renderHook(() => useCalendarDays()).result.current;

const THURSDAY = parseCalendarDate("2026-10-22", new Date());

describe(isDayShown, () => {
  it("shows the day a day view opens on, and no other", () => {
    expect(isDayShown("2026-10-22", { anchor: THURSDAY, layout: "day" })).toBe(
      true,
    );
    expect(isDayShown("2026-10-21", { anchor: THURSDAY, layout: "day" })).toBe(
      false,
    );
    expect(isDayShown("2026-10-23", { anchor: THURSDAY, layout: "day" })).toBe(
      false,
    );
  });

  it("shows the whole week around the day it opens on", () => {
    expect(isDayShown("2026-10-18", { anchor: THURSDAY, layout: "week" })).toBe(
      true,
    );
    expect(isDayShown("2026-10-24", { anchor: THURSDAY, layout: "week" })).toBe(
      true,
    );
    expect(isDayShown("2026-10-17", { anchor: THURSDAY, layout: "week" })).toBe(
      false,
    );
    expect(isDayShown("2026-10-25", { anchor: THURSDAY, layout: "week" })).toBe(
      false,
    );
  });

  it("shows the days of the month around the day it opens on", () => {
    expect(
      isDayShown("2026-10-01", { anchor: THURSDAY, layout: "month" }),
    ).toBe(true);
    expect(
      isDayShown("2026-10-31", { anchor: THURSDAY, layout: "month" }),
    ).toBe(true);
    expect(
      isDayShown("2026-12-15", { anchor: THURSDAY, layout: "month" }),
    ).toBe(false);
  });

  it("gives the Charts and Totals the table's days", () => {
    const options = { lastDay: "2026-11-04" };
    const table = getLayoutDays("table", THURSDAY, options);

    expect(getLayoutDays("charts", THURSDAY, options)).toStrictEqual(table);
    expect(getLayoutDays("totals", THURSDAY, options)).toStrictEqual(table);
    expect(
      isDayShown("2026-11-10", {
        anchor: THURSDAY,
        layout: "charts",
        options: { lastDay: "2026-11-30" },
      }),
    ).toBe(true);
  });

  it("follows the table's days and the timeline's scale", () => {
    expect(
      isDayShown("2026-11-10", {
        anchor: THURSDAY,
        layout: "table",
        options: { lastDay: "2026-11-30" },
      }),
    ).toBe(true);
    expect(
      isDayShown("2026-12-30", {
        anchor: THURSDAY,
        layout: "table",
        options: { lastDay: "2026-11-30" },
      }),
    ).toBe(false);
    expect(
      isDayShown("2026-10-20", {
        anchor: THURSDAY,
        layout: "timeline",
        options: { scale: "week" },
      }),
    ).toBe(true);
    expect(
      isDayShown("2026-10-29", {
        anchor: THURSDAY,
        layout: "timeline",
        options: { scale: "week" },
      }),
    ).toBe(false);
  });

  describe(getZonedMidnight, () => {
    it("begins a day at the zone's own midnight, behind UTC, ahead of it, and in UTC", () => {
      expect(
        getZonedMidnight("2026-03-04", "America/New_York").toISOString(),
      ).toBe("2026-03-04T05:00:00.000Z");
      expect(getZonedMidnight("2026-03-04", "Asia/Tokyo").toISOString()).toBe(
        "2026-03-03T15:00:00.000Z",
      );
      expect(getZonedMidnight("2026-03-04", "UTC").toISOString()).toBe(
        "2026-03-04T00:00:00.000Z",
      );
    });

    it("follows the zone's offset across a change to summer time", () => {
      expect(
        getZonedMidnight("2026-03-08", "America/New_York").toISOString(),
      ).toBe("2026-03-08T05:00:00.000Z");
      expect(
        getZonedMidnight("2026-03-09", "America/New_York").toISOString(),
      ).toBe("2026-03-09T04:00:00.000Z");
    });
  });

  describe(getRangeDates, () => {
    it("is the anchor's whole month without a last day, or when the last day is before it", () => {
      expect(getRangeDates(THURSDAY)).toStrictEqual({
        first: "2026-10-01",
        last: "2026-10-31",
      });
      expect(getRangeDates(THURSDAY, "2026-10-01")).toStrictEqual({
        first: "2026-10-01",
        last: "2026-10-31",
      });
    });

    it("runs from the anchor through the last day", () => {
      expect(getRangeDates(THURSDAY, "2026-11-04")).toStrictEqual({
        first: "2026-10-22",
        last: "2026-11-04",
      });
    });

    it("stops a year from the anchor", () => {
      expect(getRangeDates(THURSDAY, "2030-01-01")).toStrictEqual({
        first: "2026-10-22",
        last: "2027-10-22",
      });
    });
  });

  describe(isWholeMonth, () => {
    it("holds for a month's first day through its last, and for nothing else", () => {
      expect(isWholeMonth("2028-02-01", "2028-02-29")).toBe(true);
      expect(isWholeMonth("2028-02-01", "2028-02-28")).toBe(false);
      expect(isWholeMonth("2028-02-02", "2028-02-29")).toBe(false);
    });
  });

  describe(shiftDayRange, () => {
    it("steps a whole month to the next or the previous month", () => {
      const month = { first: "2026-01-01", last: "2026-01-31" };

      expect(shiftDayRange(month, 1)).toStrictEqual({
        first: "2026-02-01",
        last: "2026-02-28",
      });
      expect(shiftDayRange(month, -1)).toStrictEqual({
        first: "2025-12-01",
        last: "2025-12-31",
      });
    });

    it("steps any other range by its length", () => {
      const range = { first: "2026-03-10", last: "2026-03-19" };

      expect(shiftDayRange(range, 1)).toStrictEqual({
        first: "2026-03-20",
        last: "2026-03-29",
      });
      expect(shiftDayRange(range, -1)).toStrictEqual({
        first: "2026-02-28",
        last: "2026-03-09",
      });
    });
  });

  describe(toTodayRange, () => {
    it("is today's month for a whole month, else a range of the same length from today", () => {
      expect(
        toTodayRange({ first: "2026-01-01", last: "2026-01-31" }, "2026-06-15"),
      ).toStrictEqual({ first: "2026-06-01", last: "2026-06-30" });
      expect(
        toTodayRange({ first: "2026-03-10", last: "2026-03-19" }, "2026-06-15"),
      ).toStrictEqual({ first: "2026-06-15", last: "2026-06-24" });
    });
  });
});
