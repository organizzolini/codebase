import { afterEach, describe, expect, it, vi } from "vitest";

import {
  dateRule,
  filterRule,
  periodRule,
} from "../../../../../../../testing/event-filters";

import {
  readDates,
  readDateView,
  readRules,
  readTimelineScale,
  snapLinkDays,
  toDatesSearch,
  toFilterEdit,
} from "./date-rules.utilities";

const SUN = filterRule("body", "IS", ["body_sun"]);
const MARCH = dateRule("2026-03-04", "2026-03-20");
describe("date rules utilities", () => {
  describe(readDates, () => {
    it("reads the date rule's ends, or nothing", () => {
      expect(readDates([SUN, MARCH])).toStrictEqual([
        "2026-03-04",
        "2026-03-20",
      ]);
      expect(readDates([SUN])).toBeUndefined();
      expect(readDates(undefined)).toBeUndefined();
    });
  });

  describe(readDateView, () => {
    it("frames a calendar on its month, and gives a range its ends and scale", () => {
      const grid = [dateRule("2026-11-29", "2027-01-02")];

      expect(readDateView(readDates(grid), "calendar-month")).toStrictEqual({
        day: "2026-12-01",
      });
      expect(readDateView(readDates(grid), "calendar-year")).toStrictEqual(
        readDateView(readDates(grid), "calendar-month"),
      );
      expect(readDateView(readDates([MARCH]), "timeline")).toStrictEqual({
        day: "2026-03-04",
        lastDay: "2026-03-20",
        scale: "month",
      });
      expect(readDateView(readDates([SUN]), "table")).toStrictEqual({});
    });
  });

  describe(readTimelineScale, () => {
    it("fits the link's days, the month with none", () => {
      expect(readTimelineScale([periodRule("this-year")])).toBe("year");
      expect(readTimelineScale([periodRule("this-week")])).toBe("week");
      expect(readTimelineScale([SUN])).toBe("month");
    });
  });

  describe(readRules, () => {
    it("drops the date rule alone", () => {
      expect(readRules([MARCH, SUN])).toStrictEqual([SUN]);
    });
  });

  describe(toDatesSearch, () => {
    it("replaces the date rule, from the first page", () => {
      const search = toDatesSearch(
        {
          filtering: { rules: [MARCH, SUN] },
          pagination: { page: 3, size: 100 },
        },
        ["2026-04-01", "2026-04-02"],
      );

      expect(search).toStrictEqual({
        filtering: { rules: [SUN, dateRule("2026-04-01", "2026-04-02")] },
        pagination: undefined,
      });
    });
  });

  describe(toFilterEdit, () => {
    it("takes the days out of the rules, null where there are none", () => {
      const hour = filterRule("hour", "GREATER_THAN", [2]);
      const days = dateRule("2026-03-01", "2026-03-31");
      const rules = [
        { field: "hour", operator: "GREATER_THAN", values: ["2"] },
      ];

      expect(
        toFilterEdit([filterRule("hour", "GREATER_THAN", ["2"]), days]),
      ).toStrictEqual({ dates: ["2026-03-01", "2026-03-31"], rules });
      expect(toFilterEdit([hour]).dates).toBeNull();
    });
  });

  describe("a period named in words", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
      vi.useRealTimers();
    });

    it("is this month wherever the link is opened, January in January", () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2027-01-15T12:00:00Z"));

      expect(readDates([periodRule("this-month")])).toStrictEqual([
        "2027-01-01",
        "2027-01-31",
      ]);
      expect(
        readDateView(readDates([periodRule("this-month")]), "calendar-month"),
      ).toStrictEqual({ day: "2027-01-01" });
    });

    it("takes the reader's own day, not UTC's", () => {
      vi.stubEnv("TZ", "Pacific/Auckland");
      vi.useFakeTimers({ toFake: ["Date"] });
      // Still March in UTC and New York, already April in Auckland.
      vi.setSystemTime(new Date("2026-03-31T20:00:00Z"));

      expect(readDates([periodRule("this-month")])).toStrictEqual([
        "2026-04-01",
        "2026-04-30",
      ]);
    });

    it("stays where the strips take the days it stands for", () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2026-12-25T12:00:00Z"));

      expect(toFilterEdit([periodRule("this-week")]).dates).toStrictEqual([
        "2026-12-20",
        "2026-12-26",
      ]);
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
