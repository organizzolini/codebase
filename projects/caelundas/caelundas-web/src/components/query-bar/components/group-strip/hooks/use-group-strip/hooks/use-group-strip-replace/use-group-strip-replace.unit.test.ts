import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useGroupStripReplace } from "./use-group-strip-replace";

import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";

const { createGroupHandlers, replaceGroupRun } = renderHook(() =>
  useGroupStripReplace(),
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
const DAY: EventGroupLevelInput = { field: "day" };
const WEEKDAY: EventGroupLevelInput = { field: "weekday" };
const EVENT_TYPE: EventGroupLevelInput = { field: "tag:event-type" };
const BODY: EventGroupLevelInput = { field: "tag:body" };
const SUN: EventGroupLevelInput = { field: "tag:body", tags: ["body_sun"] };
const SUN_AND_MARS: EventGroupLevelInput = {
  field: "tag:body",
  tags: ["body_sun", "body_mars"],
};

describe(useGroupStripReplace, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupStripReplace());

    expect(result.current).toStrictEqual({
      createGroupHandlers: expect.any(Function),
      replaceGroupRun: expect.any(Function),
    });
  });

  describe("group-strip-replace utilities", () => {
    describe(replaceGroupRun, () => {
      it("puts the ticked picks in the facet's place, one level a field", () => {
        expect(
          replaceGroupRun(["body_sun", "body_mars"], {
            fields: FIELDS,
            grouping: [EVENT_TYPE, WEEKDAY],
            levels: [0],
          }),
        ).toStrictEqual([SUN_AND_MARS, WEEKDAY]);
        expect(
          replaceGroupRun(["body_sun", "event-type", "day"], {
            fields: FIELDS,
            grouping: [WEEKDAY],
            levels: [0],
          }),
        ).toStrictEqual([EVENT_TYPE, SUN, DAY]);
      });

      it("moves a period another facet holds, leaving no copy", () => {
        expect(
          replaceGroupRun(["day"], {
            fields: FIELDS,
            grouping: [DAY, BODY],
            levels: [1],
          }),
        ).toStrictEqual([DAY]);
        expect(
          replaceGroupRun(["day"], {
            fields: FIELDS,
            grouping: [BODY, DAY],
            levels: [0],
          }),
        ).toStrictEqual([DAY]);
      });

      it("brings in the values another facet holds of a field now picked here", () => {
        expect(
          replaceGroupRun(["body_mars"], {
            fields: FIELDS,
            grouping: [EVENT_TYPE, SUN],
            levels: [0],
          }),
        ).toStrictEqual([
          { field: "tag:body", tags: ["body_mars", "body_sun"] },
        ]);
      });

      it("replaces only the facet's levels, keeping the others in order", () => {
        expect(
          replaceGroupRun(["day"], {
            fields: FIELDS,
            grouping: [BODY, WEEKDAY],
            levels: [0],
          }),
        ).toStrictEqual([DAY, WEEKDAY]);
      });

      it("removes the facet when nothing is ticked, the default once none is left", () => {
        expect(
          replaceGroupRun([], {
            fields: FIELDS,
            grouping: [SUN, WEEKDAY],
            levels: [0],
          }),
        ).toStrictEqual([WEEKDAY]);
        expect(
          replaceGroupRun([], {
            fields: FIELDS,
            grouping: [SUN],
            levels: [0],
          }),
        ).toStrictEqual([]);
      });

      it("means the default once the pick is Event Type alone", () => {
        expect(
          replaceGroupRun(["event-type"], {
            fields: FIELDS,
            grouping: [WEEKDAY],
            levels: [0],
          }),
        ).toStrictEqual([]);
      });

      it("picks a field by its own key", () => {
        expect(
          replaceGroupRun(["body"], {
            fields: FIELDS,
            grouping: [WEEKDAY, DAY],
            levels: [0],
          }),
        ).toStrictEqual([BODY, DAY]);
      });
    });

    describe(createGroupHandlers, () => {
      const DEFAULT = {
        fields: FIELDS,
        grouping: [EVENT_TYPE],
        isDefaultGrouping: true,
        items: [],
      };

      it("leaves tag boxes empty while the grouping is the default", () => {
        const { rowValues } = createGroupHandlers({
          ...DEFAULT,
          onGroupingChange: vi.fn<() => void>(),
        });

        expect(rowValues).toStrictEqual([]);
      });

      it("replaces the default with a pick", () => {
        const onGroupingChange =
          vi.fn<(grouping: EventGroupLevelInput[]) => void>();
        const { applyValues } = createGroupHandlers({
          ...DEFAULT,
          onGroupingChange,
        });

        applyValues([]);

        expect(onGroupingChange).not.toHaveBeenCalled();

        applyValues(["body_sun"]);

        expect(onGroupingChange).toHaveBeenCalledWith([SUN]);
      });

      it("edits the levels of a grouping that is not the default", () => {
        const onGroupingChange =
          vi.fn<(grouping: EventGroupLevelInput[]) => void>();
        const { applyValues, rowValues } = createGroupHandlers({
          ...DEFAULT,
          grouping: [BODY],
          isDefaultGrouping: false,
          onGroupingChange,
        });

        expect(rowValues).toStrictEqual(["body"]);

        applyValues([...rowValues, "body_sun"]);

        expect(onGroupingChange).toHaveBeenCalledWith([SUN]);
      });
    });

    describe("replaceGroupRun appending", () => {
      it("adds the ticked values at the end when the facet holds no level", () => {
        expect(
          replaceGroupRun(["body_sun"], {
            fields: FIELDS,
            grouping: [DAY],
            levels: [],
          }),
        ).toStrictEqual([DAY, SUN]);
      });
    });
  });
});
