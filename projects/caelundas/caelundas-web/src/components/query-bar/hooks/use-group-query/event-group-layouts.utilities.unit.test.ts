import { describe, expect, it } from "vitest";

import { LAYOUT_NAMES } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";

import {
  findUnofferedPeriod,
  isComparable,
  isComparing,
  isOfferedGroup,
  toOfferedGrouping,
} from "./event-group-layouts.utilities";

const day = ["during_day"];
const hour = ["hour"];
const planet = ["planet"];
const sign = ["sign"];

describe("event group layouts utilities", () => {
  describe(isOfferedGroup, () => {
    it.each(LAYOUT_NAMES)("offers every tag field in %s", (layout) => {
      expect(isOfferedGroup("planet", layout)).toBe(true);
      expect(isOfferedGroup("tags", layout)).toBe(true);
    });

    it.each(["calendar-month", "calendar-week", "calendar-day"] as const)(
      "offers no date group in %s",
      (layout) => {
        expect(isOfferedGroup("during-day", layout)).toBe(false);
        expect(isOfferedGroup("year", layout)).toBe(false);
        expect(isOfferedGroup("end-hour", layout)).toBe(false);
      },
    );

    it("offers the start and end weekday and hour in the timeline, and nothing of During", () => {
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
          "during-day",
          "during-year",
          "week",
          "month",
        ].map((field) => isOfferedGroup(field, "timeline")),
      ).toStrictEqual([false, false, false, false, false, false, false]);
    });

    it.each(["table", "charts", "totals"] as const)(
      "offers every date group in %s",
      (layout) => {
        expect(isOfferedGroup("during-day", layout)).toBe(true);
        expect(isOfferedGroup("end-month", layout)).toBe(true);
        expect(isOfferedGroup("weekday", layout)).toBe(true);
      },
    );
  });

  describe(isComparable, () => {
    it("is false for a year, month, week or day of During, Start or End", () => {
      for (const field of [
        "during-day",
        "month",
        "end-week",
        "year",
        "during-year",
      ]) {
        expect(isComparable([[field]])).toBe(false);
      }
    });

    it("is true for weekday, hour, a tag level, and no level", () => {
      expect(isComparable([])).toBe(true);
      expect(isComparable([hour, ["end_hour"]])).toBe(true);
      expect(isComparable([["weekday"], planet, sign])).toBe(true);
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
        "during_day",
      );
      expect(findUnofferedPeriod([planet, hour], "timeline")).toBeUndefined();
    });

    it("finds none in a link without a grouping or a layout", () => {
      expect(findUnofferedPeriod(undefined, "calendar-month")).toBeUndefined();
      expect(findUnofferedPeriod([day], undefined)).toBeUndefined();
    });
  });

  describe(toOfferedGrouping, () => {
    it("drops the periods the layout does not offer, and the levels left empty", () => {
      const group = [day, ["planet", "year"], hour];

      expect(toOfferedGrouping(group, "calendar-month")).toStrictEqual([
        planet,
      ]);
      expect(toOfferedGrouping(group, "timeline")).toStrictEqual([
        planet,
        hour,
      ]);
      expect(toOfferedGrouping(group, "charts")).toStrictEqual(group);
    });
  });
});
