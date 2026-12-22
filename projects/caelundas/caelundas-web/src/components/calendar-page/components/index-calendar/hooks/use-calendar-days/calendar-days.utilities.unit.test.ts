import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRangeDates } from "../../../../../layouts/hooks/use-range-navigation/hooks/use-range-dates/use-range-dates";

import {
  getLayoutDays,
  getMonthGrid,
  parseCalendarDate,
  toEventDays,
  toLastInstant,
  toRangeDates,
} from "./calendar-days.utilities";
import { useCalendarDays } from "./use-calendar-days";

const { getRangeDates } = renderHook(() => useRangeDates()).result.current;
const { getZonedMidnight, isWholeMonth } = renderHook(() => useCalendarDays())
  .result.current;

const THURSDAY = parseCalendarDate("2026-10-22", new Date());

describe("calendar days", () => {
  it("hands out the pure range dates, which the table's days run through", () => {
    expect(getRangeDates).toBe(toRangeDates);
    expect(toRangeDates(THURSDAY, "2026-11-04")).toStrictEqual({
      first: "2026-10-22",
      last: "2026-11-04",
    });
  });

  it("gives the Charts and Totals the table's days", () => {
    const options = { lastDay: "2026-11-04" };
    const table = getLayoutDays("table", THURSDAY, options);

    expect(getLayoutDays("charts", THURSDAY, options)).toStrictEqual(table);
    expect(getLayoutDays("totals", THURSDAY, options)).toStrictEqual(table);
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

    it("stops a year from the anchor by default, and allows arbitrary spans when uncapped", () => {
      expect(getRangeDates(THURSDAY, "2030-01-01")).toStrictEqual({
        first: "2026-10-22",
        last: "2027-10-22",
      });
      expect(
        getRangeDates(THURSDAY, "2030-01-01", Number.POSITIVE_INFINITY),
      ).toStrictEqual({
        first: "2026-10-22",
        last: "2030-01-01",
      });
      expect(
        getLayoutDays("skyfield", THURSDAY, { lastDay: "2030-01-01" }).visible,
      ).toStrictEqual({
        end: new Date("2030-01-02T00:00:00.000Z"),
        start: new Date("2026-10-22T00:00:00.000Z"),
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

  describe(toLastInstant, () => {
    it("stops a midnight ending short of that midnight, and keeps an instant's own", () => {
      const start = new Date("2026-03-10T12:00:00Z");
      const midnight = new Date("2026-03-11T00:00:00Z");

      expect(toLastInstant({ end: midnight, start }).toISOString()).toBe(
        "2026-03-10T23:59:59.999Z",
      );
      expect(toLastInstant({ end: start, start })).toStrictEqual(start);
    });
  });

  describe(toEventDays, () => {
    it("reads an event's days in the zone asked for", () => {
      const event = {
        end: new Date("2026-03-11T00:00:00Z"),
        start: new Date("2026-03-10T02:00:00Z"),
      };

      expect(toEventDays(event, "UTC")).toStrictEqual([
        "2026-03-10",
        "2026-03-10",
      ]);
      expect(toEventDays(event, "America/New_York")).toStrictEqual([
        "2026-03-09",
        "2026-03-10",
      ]);
    });

    it("holds every day of the data on the side an event is open", () => {
      const date = new Date("2026-03-10T02:00:00Z");
      const [first, last] = toEventDays({ end: null, start: null }, "UTC");

      expect(first < "1901-01-01").toBe(true);
      expect(last > "2100-01-01").toBe(true);
      expect(toEventDays({ end: null, start: date }, "UTC")).toStrictEqual([
        "2026-03-10",
        last,
      ]);
      expect(toEventDays({ end: date, start: null }, "UTC")).toStrictEqual([
        first,
        "2026-03-10",
      ]);
    });
  });

  describe(getMonthGrid, () => {
    it("draws whole weeks from the Sunday on or before the first to the Saturday on or after the last", () => {
      const grid = getMonthGrid(new Date("2026-03-10T12:00:00Z"));

      expect(grid.firstDay).toBe("2026-03-01");
      expect(grid.lastDay).toBe("2026-03-31");
      expect(grid.weeks).toHaveLength(5);
      expect(grid.weeks[0]?.[0]).toBe("2026-03-01");
      expect(grid.weeks.at(-1)?.at(-1)).toBe("2026-04-04");
    });

    it("starts before the first when the month does not begin on a Sunday", () => {
      const grid = getMonthGrid(new Date("2026-04-10T12:00:00Z"));

      expect(grid.weeks[0]?.[0]).toBe("2026-03-29");
    });
  });
});
