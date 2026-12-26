import { describe, expect, it } from "vitest";

import { LAYOUT_NAMES } from "../use-layout-parameters/layout-names.constants";

import {
  findUnofferedPeriod,
  isComparable,
  isComparing,
  isOfferedGroup,
  listLevelKeys,
  toOfferedGrouping,
} from "./event-group-layouts.utilities";

const day = "end-day";
const hour = "hour";
const planet = "planet";
const sign = "sign";

describe("event group layouts utilities", () => {
  describe(isOfferedGroup, () => {
    it.each(LAYOUT_NAMES)("offers every attribute field in %s", (layout) => {
      expect(isOfferedGroup("planet", layout)).toBe(true);
      expect(isOfferedGroup("attributes", layout)).toBe(true);
    });

    it.each(["calendar-month", "calendar-week", "calendar-day"] as const)(
      "offers no date group in %s",
      (layout) => {
        expect(isOfferedGroup("end-day", layout)).toBe(false);
        expect(isOfferedGroup("year", layout)).toBe(false);
        expect(isOfferedGroup("end-hour", layout)).toBe(false);
      },
    );

    it("offers the start and end weekday and hour in the timeline, and no period a date divides by", () => {
      expect(
        ["weekday", "hour", "end-weekday", "end-hour"].map((field) =>
          isOfferedGroup(field, "timeline"),
        ),
      ).toStrictEqual([true, true, true, true]);
      expect(
        [
          "year",
          "day",
          "end-day",
          "decade",
          "end-century",
          "week",
          "month",
        ].map((field) => isOfferedGroup(field, "timeline")),
      ).toStrictEqual([false, false, false, false, false, false, false]);
    });

    it.each(["table", "charts", "totals"] as const)(
      "offers every date group in %s",
      (layout) => {
        expect(isOfferedGroup("end-decade", layout)).toBe(true);
        expect(isOfferedGroup("end-month", layout)).toBe(true);
        expect(isOfferedGroup("weekday", layout)).toBe(true);
      },
    );
  });

  describe(isComparable, () => {
    it("is false for a century, decade, year, month, week or day of Start or End", () => {
      for (const field of [
        "day",
        "month",
        "end-week",
        "year",
        "decade",
        "end-century",
      ]) {
        expect(isComparable([field])).toBe(false);
      }
    });

    it("is true for weekday, hour, an attribute level, and no level", () => {
      expect(isComparable([])).toBe(true);
      expect(isComparable([hour, "end-hour"])).toBe(true);
      expect(isComparable(["weekday", planet, sign])).toBe(true);
    });

    it("is false when any one level is a date that splits the period", () => {
      expect(isComparable([planet, day])).toBe(false);
    });
  });

  describe(isComparing, () => {
    it("is the link's comparison while the grouping leaves a period before to compare with", () => {
      expect(isComparing(true, [planet])).toBe(true);
      expect(isComparing(true, [day])).toBe(false);
    });

    it("is never on when the link does not compare", () => {
      expect(isComparing(undefined, [planet])).toBe(false);
      expect(isComparing(false, [planet])).toBe(false);
    });
  });

  describe(findUnofferedPeriod, () => {
    it("names the first period the layout cannot group by", () => {
      expect(findUnofferedPeriod([planet, day, hour], "calendar-month")).toBe(
        "end-day",
      );
      expect(findUnofferedPeriod([planet, hour], "timeline")).toBeUndefined();
    });

    it("finds none in a link without a grouping or a layout", () => {
      expect(findUnofferedPeriod(undefined, "calendar-month")).toBeUndefined();
      expect(findUnofferedPeriod([day], undefined)).toBeUndefined();
    });
  });

  describe(toOfferedGrouping, () => {
    it("drops the periods the layout does not offer, with their headings", () => {
      const grouping = {
        filters: ["end-day/2026-03-01", "planet/venus"],
        levels: [day, planet, hour],
      };

      expect(toOfferedGrouping(grouping, "calendar-month")).toStrictEqual({
        filters: ["planet/venus"],
        levels: [planet],
      });
      expect(toOfferedGrouping(grouping, "timeline")).toStrictEqual({
        filters: ["planet/venus"],
        levels: [planet, hour],
      });
      expect(toOfferedGrouping(grouping, "charts")).toStrictEqual(grouping);
    });

    it("is none when no level is left", () => {
      expect(
        toOfferedGrouping({ levels: [day] }, "calendar-month"),
      ).toBeUndefined();
    });
  });

  describe(listLevelKeys, () => {
    it("is each level's chosen headings, or its own slug for all of them", () => {
      expect(
        listLevelKeys({
          filters: ["planet/venus", "planet/mars"],
          levels: [planet, sign],
        }),
      ).toStrictEqual([["venus", "mars"], [sign]]);
    });
  });
});
