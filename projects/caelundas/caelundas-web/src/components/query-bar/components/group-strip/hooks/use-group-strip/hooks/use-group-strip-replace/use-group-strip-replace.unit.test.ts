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

const { createGroupHandlers, replaceGroupLevels } = renderHook(() =>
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
      replaceGroupLevels: expect.any(Function),
    });
  });

  describe("group-strip-replace utilities", () => {
    describe(replaceGroupLevels, () => {
      it("puts the ticked picks in the facet's place, one level a field", () => {
        expect(
          replaceGroupLevels(["body_sun", "body_mars"], {
            fields: FIELDS,
            grouping: [EVENT_TYPE, WEEKDAY],
            replaced: [0],
          }),
        ).toStrictEqual([SUN_AND_MARS, WEEKDAY]);
        expect(
          replaceGroupLevels(["body_sun", "event-type", "day"], {
            fields: FIELDS,
            grouping: [WEEKDAY],
            replaced: [0],
          }),
        ).toStrictEqual([EVENT_TYPE, SUN, DAY]);
      });

      it("moves a period another facet holds, leaving no copy", () => {
        expect(
          replaceGroupLevels(["day"], {
            fields: FIELDS,
            grouping: [DAY, BODY],
            replaced: [1],
          }),
        ).toStrictEqual([DAY]);
        expect(
          replaceGroupLevels(["day"], {
            fields: FIELDS,
            grouping: [BODY, DAY],
            replaced: [0],
          }),
        ).toStrictEqual([DAY]);
      });

      it("brings in the values another facet holds of a field now picked here", () => {
        expect(
          replaceGroupLevels(["body_mars"], {
            fields: FIELDS,
            grouping: [EVENT_TYPE, SUN],
            replaced: [0],
          }),
        ).toStrictEqual([
          { field: "tag:body", tags: ["body_mars", "body_sun"] },
        ]);
      });

      it("replaces only the facet's levels, keeping the others in order", () => {
        expect(
          replaceGroupLevels(["day"], {
            fields: FIELDS,
            grouping: [BODY, WEEKDAY],
            replaced: [0],
          }),
        ).toStrictEqual([DAY, WEEKDAY]);
      });

      it("removes the facet when nothing is ticked, the default once none is left", () => {
        expect(
          replaceGroupLevels([], {
            fields: FIELDS,
            grouping: [SUN, WEEKDAY],
            replaced: [0],
          }),
        ).toStrictEqual([WEEKDAY]);
        expect(
          replaceGroupLevels([], {
            fields: FIELDS,
            grouping: [SUN],
            replaced: [0],
          }),
        ).toStrictEqual([]);
      });

      it("means the default once the pick is Event Type alone", () => {
        expect(
          replaceGroupLevels(["event-type"], {
            fields: FIELDS,
            grouping: [WEEKDAY],
            replaced: [0],
          }),
        ).toStrictEqual([]);
      });

      it("picks a field by its own key", () => {
        expect(
          replaceGroupLevels(["body"], {
            fields: FIELDS,
            grouping: [WEEKDAY, DAY],
            replaced: [0],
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

    describe("replaceGroupLevels appending", () => {
      it("adds the ticked values at the end when the facet holds no level", () => {
        expect(
          replaceGroupLevels(["body_sun"], {
            fields: FIELDS,
            grouping: [DAY],
            replaced: [],
          }),
        ).toStrictEqual([DAY, SUN]);
      });
    });
  });
});
