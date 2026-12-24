import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";
import { useGroupLevels } from "../../../../../../../../hooks/use-group-levels/use-group-levels";
import { createEventGroupFields } from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useGroupStripChange } from "./use-group-strip-change";

import type { EventGroupLevelInput } from "../../../../../../../../../calendar-frame/events-api.types";

const { labelGroupLevel, toGroupValue } = renderHook(() => useGroupLevels())
  .result.current;
const { isDefault, toGrouping, toGroupingChange } = renderHook(() =>
  useGroupStripChange(),
).result.current;

const FIELDS = createEventGroupFields([
  facet({
    id: "event-type",
    name: "Event Type",
    values: [
      facetValue({ count: 3, id: "event-type_direction", name: "Direction" }),
    ],
  }),
  facet({
    id: "body",
    isDefaultGroup: false,
    name: "Body",
    values: [
      facetValue({
        count: 2,
        id: "body_sun",
        name: "Sun",
        section: "Luminaries",
      }),
      facetValue({
        count: 2,
        id: "body_mars",
        name: "Mars",
        section: "Planets",
      }),
      facetValue({
        count: 1,
        id: "body_venus",
        name: "Venus",
        section: "Planets",
      }),
    ],
  }),
  ...DERIVED_FACETS,
]);
const BODY: EventGroupLevelInput = { field: "tag:body" };
const DAY: EventGroupLevelInput = { field: "day" };
const MARS: EventGroupLevelInput = { field: "tag:body", tags: ["body_mars"] };

describe(useGroupStripChange, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupStripChange());

    expect(result.current).toStrictEqual({
      isDefault: expect.any(Function),
      toGrouping: expect.any(Function),
      toGroupingChange: expect.any(Function),
      wantLevels: expect.any(Function),
    });
  });

  describe(isDefault, () => {
    it("is Event Type alone, whole", () => {
      expect(isDefault([{ field: "tag:event-type" }], FIELDS)).toBe(true);
      expect(isDefault([BODY], FIELDS)).toBe(false);
      expect(
        isDefault(
          [{ field: "tag:event-type", tags: ["event-type_direction"] }],
          FIELDS,
        ),
      ).toBe(false);
    });
  });

  describe(toGroupingChange, () => {
    it("is the default again when Event Type alone is ticked", () => {
      expect(
        toGroupingChange(["event-type"], { fields: FIELDS, grouping: [DAY] }),
      ).toStrictEqual([]);
    });

    it("groups by the values and periods ticked", () => {
      expect(
        toGroupingChange(["body_mars", "day"], {
          fields: FIELDS,
          grouping: [BODY],
        }),
      ).toStrictEqual([MARS, DAY]);
    });
  });

  describe(toGrouping, () => {
    it("reads a ticked derived field, and drops one no longer ticked", () => {
      expect(toGrouping(["day"], [], FIELDS)).toStrictEqual([DAY]);
      expect(toGrouping(["week"], [DAY], FIELDS)).toStrictEqual([
        { field: "week" },
      ]);
    });

    it("reads the end's period as its own level, beside the start's", () => {
      expect(toGrouping(["month", "end-month"], [], FIELDS)).toStrictEqual([
        { field: "month" },
        { field: "end-month" },
      ]);
      expect(toGroupValue([{ field: "end-month" }])).toStrictEqual([
        "end-month",
      ]);
      expect(labelGroupLevel({ field: "end-month" }, FIELDS)).toBe(
        "End / Month",
      );
      expect(labelGroupLevel({ field: "month" }, FIELDS)).toBe("Start / Month");
    });

    it("writes a ticked field as its one level, with no values", () => {
      expect(toGrouping(["body"], [], FIELDS)).toStrictEqual([BODY]);
    });

    it("writes only the values ticked, in rank order", () => {
      expect(toGrouping(["body_mars", "body_sun"], [], FIELDS)).toStrictEqual([
        { field: "tag:body", tags: ["body_mars", "body_sun"] },
      ]);
    });

    it("collapses every value ticked into the whole field", () => {
      expect(
        toGrouping(["body_sun", "body_mars", "body_venus"], [], FIELDS),
      ).toStrictEqual([BODY]);
    });

    it("narrows a whole field to a value ticked in it", () => {
      expect(toGrouping(["body", "body_mars"], [BODY], FIELDS)).toStrictEqual([
        MARS,
      ]);
    });

    it("never writes a heading or section", () => {
      expect(
        toGrouping(
          ["heading:Body", "section:tag:body:Planets", "body_mars"],
          [],
          FIELDS,
        ),
      ).toStrictEqual([MARS]);
    });

    it("keeps the levels already there in place and adds new ones after", () => {
      expect(toGrouping(["day", "body_mars"], [DAY], FIELDS)).toStrictEqual([
        DAY,
        MARS,
      ]);
      expect(
        toGrouping(["body_mars", "day"], [MARS, DAY], FIELDS),
      ).toStrictEqual([MARS, DAY]);
    });

    it("gives a level of ticked values the picks as they are now", () => {
      expect(toGrouping(["body_venus"], [MARS], FIELDS)).toStrictEqual([
        { field: "tag:body", tags: ["body_venus"] },
      ]);
    });

    it("drops what is no longer ticked, and puts no cap on the levels", () => {
      expect(toGrouping([], [DAY], FIELDS)).toStrictEqual([]);
      expect(
        toGrouping(["day", "week", "month", "year"], [], FIELDS),
      ).toHaveLength(4);
    });
  });
});
