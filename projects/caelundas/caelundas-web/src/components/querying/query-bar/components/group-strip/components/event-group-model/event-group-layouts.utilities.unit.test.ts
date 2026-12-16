import { describe, expect, it } from "vitest";

import { LAYOUT_NAMES } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.constants";

import {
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

    it.each(["month", "week", "day"] as const)(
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

  describe(pickOfferedGroups, () => {
    it("keeps the levels the layout offers, in order", () => {
      expect(pickOfferedGroups([day, planet, hour], "month")).toStrictEqual([
        planet,
      ]);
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
      expect(mergeDormantGroups([sign], [day, planet], "month")).toStrictEqual([
        day,
        sign,
      ]);
    });

    it("drops the dormant levels past three, the last of them first", () => {
      expect(
        mergeDormantGroups([planet, sign], [day, planet, hour], "month"),
      ).toStrictEqual([day, planet, sign]);
      expect(
        mergeDormantGroups([planet, sign, body], [day, planet, sign], "month"),
      ).toStrictEqual([planet, sign, body]);
    });

    it("drops the dormant levels, and none of the visible, when the visible alone pass three", () => {
      expect(
        mergeDormantGroups([planet, sign, body, hour], [day, planet], "month"),
      ).toStrictEqual([planet, sign, body, hour]);
    });

    it("keeps the dormant levels when the visible ones are cleared", () => {
      expect(mergeDormantGroups([], [day, planet], "month")).toStrictEqual([
        day,
      ]);
    });

    it("keeps nothing dormant where every level is offered", () => {
      expect(mergeDormantGroups([sign], [day, planet], "table")).toStrictEqual([
        sign,
      ]);
    });
  });
});
