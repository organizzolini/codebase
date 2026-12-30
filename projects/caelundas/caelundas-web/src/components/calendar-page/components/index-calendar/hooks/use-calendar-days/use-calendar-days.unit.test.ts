import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  dateRule,
  filterRule,
} from "../../../../../../../testing/event-filters";

import { getLayoutDays, toDays } from "./calendar-days.utilities";
import { useCalendarDays } from "./use-calendar-days";

const { periodDates, readTimelineScale, snapDates } = renderHook(() =>
  useCalendarDays(),
).result.current;

describe(useCalendarDays, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarDays());

    expect(result.current).toStrictEqual({
      formatCalendarDate: expect.anything(),
      getZonedMidnight: expect.anything(),
      isWholeMonth: expect.anything(),
      periodDates: expect.anything(),
      readTimelineScale: expect.anything(),
      snapDates: expect.anything(),
      snapLinkDays: expect.anything(),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useCalendarDays());
    const first = result.current;

    rerender();

    expect(result.current.formatCalendarDate).toBe(first.formatCalendarDate);
    expect(result.current.getZonedMidnight).toBe(first.getZonedMidnight);
    expect(result.current.isWholeMonth).toBe(first.isWholeMonth);
    expect(result.current.periodDates).toBe(first.periodDates);
    expect(result.current.snapDates).toBe(first.snapDates);
  });

  describe("readTimelineScale", () => {
    it("is the smallest scale holding the link's days", () => {
      expect(readTimelineScale([dateRule("2026-03-01", "2026-03-07")])).toBe(
        "week",
      );
    });

    it("is the month for a link naming no days", () => {
      expect(readTimelineScale([filterRule("body", "IS", ["body_sun"])])).toBe(
        "month",
      );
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

  describe("isWholeMonth", () => {
    it("is true for the first to the last day of a month", () => {
      const { isWholeMonth } = renderHook(() => useCalendarDays()).result
        .current;

      expect(isWholeMonth("2026-02-01", "2026-02-28")).toBe(true);
      expect(isWholeMonth("2026-02-01", "2026-02-27")).toBe(false);
      expect(isWholeMonth("2026-02-02", "2026-02-28")).toBe(false);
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

  describe("snapLinkDays", () => {
    const { snapLinkDays } = renderHook(() => useCalendarDays()).result.current;

    afterEach(() => {
      vi.useRealTimers();
    });

    it.each([
      ["calendar-week", "this-week"],
      ["calendar-month", "this-month"],
      ["calendar-year", "this-year"],
      ["table", "this-year"],
      ["timeline", "this-week"],
      ["charts", "this-month"],
      ["totals", "this-year"],
      ["skyfield", "this-month"],
    ] as const)("keeps the word on %s, which draws %s", (layout, period) => {
      expect(snapLinkDays(layout, [period])).toStrictEqual([period]);
    });

    it.each([
      ["calendar-day", "this-week", ["2026-12-20", "2026-12-20"]],
      ["calendar-week", "this-month", ["2026-11-29", "2026-12-05"]],
      ["calendar-week", "this-year", ["2025-12-28", "2026-01-03"]],
      ["calendar-month", "this-week", ["2026-11-29", "2027-01-02"]],
      ["calendar-month", "this-year", ["2025-12-28", "2026-01-31"]],
      ["calendar-year", "this-month", ["2026-01-01", "2026-12-31"]],
    ] as const)(
      "fixes the dates on %s, which does not draw %s",
      (layout, period, dates) => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-25T12:00:00Z"));

        expect(snapLinkDays(layout, [period])).toStrictEqual(dates);
      },
    );
  });
});
