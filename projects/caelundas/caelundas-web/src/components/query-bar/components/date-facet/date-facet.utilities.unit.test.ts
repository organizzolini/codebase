import { describe, expect, it } from "vitest";

import { dateRule, filterRule } from "../../../../../testing/event-filters";

import {
  readDates,
  readDateView,
  readRules,
  toDatesSearch,
  toFilterSearch,
} from "./date-facet.utilities";

const SUN = filterRule("body", "IS_ANY_OF", ["body_luminary_sun"]);
const MARCH = dateRule("2026-03-04", "2026-03-20");

describe("date facet utilities", () => {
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

      expect(readDateView(grid, "calendar-month")).toStrictEqual({
        day: "2026-12-01",
      });
      expect(readDateView([MARCH], "timeline")).toStrictEqual({
        day: "2026-03-04",
        lastDay: "2026-03-20",
        scale: "month",
      });
      expect(readDateView([SUN], "table")).toStrictEqual({});
    });
  });

  describe(readRules, () => {
    it("drops the date rule alone", () => {
      expect(readRules([MARCH, SUN])).toStrictEqual([SUN]);
    });
  });

  describe(toDatesSearch, () => {
    it("replaces the date rule, from the first page", () => {
      const search = toDatesSearch({ filter: [MARCH, SUN], page: 3 }, [
        "2026-04-01",
        "2026-04-02",
      ]);

      expect(search).toStrictEqual({
        filter: [SUN, dateRule("2026-04-01", "2026-04-02")],
        page: undefined,
      });
    });
  });

  describe(toFilterSearch, () => {
    it("leaves days the change keeps, and snaps days it edits", () => {
      const previous = { filter: [MARCH] };

      expect(
        toFilterSearch(previous, [MARCH, SUN], "calendar-week").filter,
      ).toStrictEqual([SUN, MARCH]);
      expect(
        toFilterSearch(previous, [dateRule("2026-04-01")], "calendar-week")
          .filter,
      ).toStrictEqual([dateRule("2026-03-29", "2026-04-04")]);
    });
  });
});
