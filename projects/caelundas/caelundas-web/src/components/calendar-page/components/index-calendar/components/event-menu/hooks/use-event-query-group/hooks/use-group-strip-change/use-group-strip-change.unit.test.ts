import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useGroupLevels } from "../../../../../../../../../query-bar/hooks/use-group-levels/use-group-levels";

import { useGroupStripChange } from "./use-group-strip-change";

import type { EventGroupLevelInput } from "../../../../../../../../../calendar-frame/events-api.types";

const { labelGroupLevel, toGroupValue } = renderHook(() => useGroupLevels())
  .result.current;
const { toGrouping, toGroupingChange } = renderHook(() => useGroupStripChange())
  .result.current;

const FIELDS = createEventGroupFields([
  facet({
    id: "type",
    name: "Type",
    values: [
      facetValue({
        count: 2,
        depth: 1,
        id: "aspect",
        name: "Aspect",
        names: ["Aspect"],
        note: "Two bodies",
        path: "aspect",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major Aspect",
        names: ["Aspect", "Major Aspect"],
        path: "aspect_major-aspect",
      }),
      facetValue({
        count: 1,
        depth: 3,
        id: "conjunct",
        name: "Conjunct",
        names: ["Aspect", "Major Aspect", "Conjunct"],
        path: "aspect_major-aspect_conjunct",
      }),
      facetValue({
        count: 1,
        depth: 1,
        id: "ingress",
        name: "Ingress",
        names: ["Ingress"],
        path: "ingress",
      }),
    ],
  }),
  ...DERIVED_FACETS,
]);
const TYPE: EventGroupLevelInput = { field: "tag:type" };
const DAY: EventGroupLevelInput = { field: "day" };

describe(useGroupStripChange, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupStripChange());

    expect(result.current).toStrictEqual({
      levelKey: expect.any(Function),
      toGrouping: expect.any(Function),
      toGroupingChange: expect.any(Function),
      wantLevels: expect.any(Function),
    });
  });

  describe(toGroupingChange, () => {
    it("is the default again when every tag root, and nothing else, is ticked", () => {
      expect(
        toGroupingChange(["tag:type"], { fields: FIELDS, grouping: [DAY] }),
      ).toStrictEqual([]);
    });

    it("groups by the tags ticked, branches among them, and the periods ticked", () => {
      expect(
        toGroupingChange(["aspect", "conjunct", "day"], {
          fields: FIELDS,
          grouping: [TYPE],
        }),
      ).toStrictEqual([
        { field: "tag:type", tags: ["aspect", "conjunct"] },
        DAY,
      ]);
    });
  });

  describe(toGrouping, () => {
    it("reads a ticked derived field, and drops one no longer ticked", () => {
      expect(toGrouping(["day"], [], FIELDS)).toStrictEqual([{ field: "day" }]);
      expect(toGrouping(["week"], [DAY], FIELDS)).toStrictEqual([
        { field: "week" },
      ]);
    });

    it("reads the end's period as its own level, beside the start's", () => {
      expect(toGrouping(["month", "end-month"], [], FIELDS)).toStrictEqual([
        { field: "month" },
        { field: "end-month" },
      ]);
      expect(toGroupValue([{ field: "end-month" }], FIELDS)).toStrictEqual([
        "end-month",
      ]);
      expect(labelGroupLevel({ field: "end-month" }, FIELDS)).toBe(
        "End / Month",
      );
      expect(labelGroupLevel({ field: "month" }, FIELDS)).toBe("Start / Month");
    });

    it("reads a tag root ticked alone as a level of its own children", () => {
      expect(toGrouping(["tag:type"], [], FIELDS)).toStrictEqual([TYPE]);
    });

    it("reads every tag ticked, a tag with tags beneath it too, as the one level of groups, with no depth and nothing above or beneath implied", () => {
      expect(toGrouping(["aspect"], [], FIELDS)).toStrictEqual([
        { field: "tag:type", tags: ["aspect"] },
      ]);
      expect(
        toGrouping(["ingress", "major", "conjunct"], [], FIELDS),
      ).toStrictEqual([
        { field: "tag:type", tags: ["major", "conjunct", "ingress"] },
      ]);
    });

    it("keeps the levels already there in place and adds new ones after", () => {
      expect(toGrouping(["day", "aspect"], [DAY], FIELDS)).toStrictEqual([
        DAY,
        { field: "tag:type", tags: ["aspect"] },
      ]);
      expect(
        toGrouping(
          ["aspect", "day"],
          [{ field: "tag:type", tags: ["aspect"] }, DAY],
          FIELDS,
        ),
      ).toStrictEqual([{ field: "tag:type", tags: ["aspect"] }, DAY]);
    });

    it("gives a level of ticked tags the picks as they are now", () => {
      const before: EventGroupLevelInput = {
        field: "tag:type",
        tags: ["ingress"],
      };

      expect(toGrouping(["conjunct"], [before], FIELDS)).toStrictEqual([
        { field: "tag:type", tags: ["conjunct"] },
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
