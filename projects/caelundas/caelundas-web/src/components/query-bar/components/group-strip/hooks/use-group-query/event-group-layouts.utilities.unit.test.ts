import { describe, expect, it } from "vitest";

import { LAYOUT_NAMES } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";

import {
  isComparable,
  isComparing,
  isOfferedGroup,
  mergeDormantGroups,
  pickOfferedGroups,
} from "./event-group-layouts.utilities";

const day = { field: "during-day" };
const hour = { field: "hour" };
const planet = { field: "tag:planet" };
const sign = { field: "tag:sign" };
const body = { field: "tag:body" };

describe("event group layouts utilities", () => {
  describe(isOfferedGroup, () => {
    it.each(LAYOUT_NAMES)("offers every tag field in %s", (layout) => {
      expect(isOfferedGroup("tag:planet", layout)).toBe(true);
      expect(isOfferedGroup("tag:*", layout)).toBe(true);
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
        expect(isComparable([{ field }])).toBe(false);
      }
    });

    it("is true for weekday, hour, a tag level, and no level", () => {
      expect(isComparable([])).toBe(true);
      expect(isComparable([hour, { field: "end-hour" }])).toBe(true);
      expect(isComparable([{ field: "weekday" }, planet, sign])).toBe(true);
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

  describe(pickOfferedGroups, () => {
    it("keeps the levels the layout offers, in order", () => {
      expect(
        pickOfferedGroups([day, planet, hour], "calendar-month"),
      ).toStrictEqual([planet]);
      expect(pickOfferedGroups([day, planet, hour], "timeline")).toStrictEqual([
        planet,
        hour,
      ]);
      expect(pickOfferedGroups([day, planet, hour], "charts")).toStrictEqual([
        day,
        planet,
        hour,
      ]);
    });
  });

  describe(mergeDormantGroups, () => {
    it("keeps a dormant level in its place", () => {
      expect(
        mergeDormantGroups([sign], [day, planet], "calendar-month"),
      ).toStrictEqual([day, sign]);
    });

    it("drops the dormant levels past three, the last of them first", () => {
      expect(
        mergeDormantGroups(
          [planet, sign],
          [day, planet, hour],
          "calendar-month",
        ),
      ).toStrictEqual([day, planet, sign]);
      expect(
        mergeDormantGroups(
          [planet, sign, body],
          [day, planet, sign],
          "calendar-month",
        ),
      ).toStrictEqual([planet, sign, body]);
    });

    it("drops the dormant levels, and none of the visible, when the visible alone pass three", () => {
      expect(
        mergeDormantGroups(
          [planet, sign, body, hour],
          [day, planet],
          "calendar-month",
        ),
      ).toStrictEqual([planet, sign, body, hour]);
    });

    it("keeps the dormant levels when the visible ones are cleared", () => {
      expect(
        mergeDormantGroups([], [day, planet], "calendar-month"),
      ).toStrictEqual([day]);
    });

    it("keeps nothing dormant where every level is offered", () => {
      expect(mergeDormantGroups([sign], [day, planet], "table")).toStrictEqual([
        sign,
      ]);
    });
  });
});
