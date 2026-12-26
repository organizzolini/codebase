import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRangeDates } from "../../../../../layouts/hooks/use-range-navigation/hooks/use-range-dates/use-range-dates";

import {
  fitScale,
  getLayoutDays,
  getMonthGrid,
  parseCalendarDate,
  periodDates,
  snapDates,
  toDays,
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

  describe(`${snapDates.name} on a year-bounded layout`, () => {
    it.each(["table", "charts", "totals"] as const)(
      "keeps at most 366 days from the first on the %s",
      (layout) => {
        expect(snapDates(layout, ["2026-01-01", "2027-06-01"])).toStrictEqual([
          "2026-01-01",
          "2027-01-01",
        ]);
        expect(snapDates(layout, ["2026-01-01", "2027-01-01"])).toStrictEqual([
          "2026-01-01",
          "2027-01-01",
        ]);
      },
    );
  });

  describe(snapDates, () => {
    it.each([
      ["calendar-day", "2026-12-23", "2026-12-31", "2026-12-23", "2026-12-23"],
      ["calendar-week", "2026-12-23", "2026-12-23", "2026-12-20", "2026-12-26"],
      [
        "calendar-month",
        "2026-12-15",
        "2026-12-15",
        "2026-11-29",
        "2027-01-02",
      ],
      // A whole month grid frames its month, so it snaps to itself.
      [
        "calendar-month",
        "2026-11-29",
        "2027-01-02",
        "2026-11-29",
        "2027-01-02",
      ],
      ["calendar-day", "2026-11-29", "2027-01-02", "2026-12-01", "2026-12-01"],
      ["calendar-week", "2026-11-29", "2027-01-02", "2026-11-29", "2026-12-05"],
      // A week across a year starts in December, its month.
      [
        "calendar-month",
        "2026-12-27",
        "2027-01-02",
        "2026-11-29",
        "2027-01-02",
      ],
      // A 53rd week holds the year's last day.
      ["calendar-week", "2026-12-31", "2026-12-31", "2026-12-27", "2027-01-02"],
      ["table", "2026-03-05", "2026-09-01", "2026-03-05", "2026-09-01"],
    ] as const)("%s takes %s to %s as %s to %s", (...row) => {
      const [layout, first, last, from, to] = row;

      expect(snapDates(layout, [first, last])).toStrictEqual([from, to]);
    });
  });

  describe(fitScale, () => {
    it.each([
      ["2026-03-04", "2026-03-04", "day"],
      ["2026-03-01", "2026-03-07", "week"],
      ["2026-03-01", "2026-03-31", "month"],
      ["2026-03-01", "2026-04-04", "year"],
      ["2026-12-27", "2027-01-02", "week"],
    ] as const)("fits %s to %s on the %s scale", (first, last, scale) => {
      expect(fitScale([first, last])).toBe(scale);
    });
  });

  describe("the year layout's days", () => {
    const YEAR = ["2026-01-01", "2026-12-31"];

    it("shows the calendar year around any of its days", () => {
      const { visible } = getLayoutDays(
        "calendar-year",
        new Date("2026-03-04T12:00:00.000Z"),
      );

      expect(toDays(visible)).toStrictEqual(YEAR);
      expect(periodDates("calendar-year", "2026-12-31")).toStrictEqual(YEAR);
    });

    it("snaps a month's grid that starts in the year before to the month's own year", () => {
      expect(
        snapDates("calendar-year", ["2025-12-28", "2026-01-31"]),
      ).toStrictEqual(YEAR);
    });
  });
});
