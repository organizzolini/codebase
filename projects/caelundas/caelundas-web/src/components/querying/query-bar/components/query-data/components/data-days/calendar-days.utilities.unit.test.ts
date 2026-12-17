import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarDays } from "../../../../../../../hooks/query-data/use-calendar-days/use-calendar-days";
import { useRangeDates } from "../../../../../../../hooks/query-data/use-range-dates/use-range-dates";

import {
  getLayoutDays,
  parseCalendarDate,
  toRangeDates,
} from "./calendar-days.utilities";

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
});
