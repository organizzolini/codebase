import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { ALL_TAGS_FIELD } from "../../../use-group-query/event-groups.constants";

import { useGroupStripReplace } from "./use-group-strip-replace";

import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";

const { createGroupHandlers, replaceGroupRun } = renderHook(() =>
  useGroupStripReplace(),
).result.current;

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
        depth: 1,
        id: "ingress",
        name: "Ingress",
        names: ["Ingress"],
        path: "ingress",
      }),
    ],
  }),
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "sun",
        name: "Sun",
        names: ["Sun"],
        path: "sun",
      }),
      facetValue({
        count: 1,
        depth: 1,
        id: "moon",
        name: "Moon",
        names: ["Moon"],
        path: "moon",
      }),
    ],
  }),
  ...DERIVED_FACETS,
]);
const DAY: EventGroupLevelInput = { field: "day" };
const WEEKDAY: EventGroupLevelInput = { field: "weekday" };
const IN_ASPECT: EventGroupLevelInput = { field: "tag:type", parent: "aspect" };
const TYPES: EventGroupLevelInput = {
  field: "tag:type",
  tags: ["aspect", "major"],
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
      it("puts the ticked tags in the facet's place, one level a root", () => {
        expect(
          replaceGroupRun(["aspect", "major"], {
            fields: FIELDS,
            grouping: [IN_ASPECT, WEEKDAY],
            levels: [0],
          }),
        ).toStrictEqual([TYPES, WEEKDAY]);
        expect(
          replaceGroupRun(["major", "sun", "day"], {
            fields: FIELDS,
            grouping: [WEEKDAY],
            levels: [0],
          }),
        ).toStrictEqual([
          { field: "tag:type", tags: ["major"] },
          { field: "tag:body", tags: ["sun"] },
          DAY,
        ]);
      });

      it("moves a period another facet holds, leaving no copy", () => {
        expect(
          replaceGroupRun(["day"], {
            fields: FIELDS,
            grouping: [DAY, IN_ASPECT],
            levels: [1],
          }),
        ).toStrictEqual([DAY]);
        expect(
          replaceGroupRun(["day"], {
            fields: FIELDS,
            grouping: [IN_ASPECT, DAY],
            levels: [0],
          }),
        ).toStrictEqual([DAY]);
      });

      it("brings in the tags another facet holds of a root now picked here, so a root keeps one level", () => {
        expect(
          replaceGroupRun(["sun", "moon"], {
            fields: FIELDS,
            grouping: [
              { field: "tag:type", tags: ["aspect"] },
              { field: "tag:body", tags: ["sun"] },
            ],
            levels: [0],
          }),
        ).toStrictEqual([{ field: "tag:body", tags: ["sun", "moon"] }]);
      });

      it("replaces only the facet's levels, keeping the others in order", () => {
        expect(
          replaceGroupRun(["day"], {
            fields: FIELDS,
            grouping: [IN_ASPECT, WEEKDAY],
            levels: [0],
          }),
        ).toStrictEqual([DAY, WEEKDAY]);
      });

      it("removes the facet when nothing is ticked, the default once none is left", () => {
        expect(
          replaceGroupRun([], {
            fields: FIELDS,
            grouping: [TYPES, WEEKDAY],
            levels: [0],
          }),
        ).toStrictEqual([WEEKDAY]);
        expect(
          replaceGroupRun([], {
            fields: FIELDS,
            grouping: [TYPES],
            levels: [0],
          }),
        ).toStrictEqual([]);
      });

      it("means the default once the picks are every root, in their order", () => {
        expect(
          replaceGroupRun(["tag:type", "tag:body"], {
            fields: FIELDS,
            grouping: [WEEKDAY],
            levels: [0],
          }),
        ).toStrictEqual([]);
      });

      it("means the default for the Tag row", () => {
        expect(
          replaceGroupRun([ALL_TAGS_FIELD], {
            fields: FIELDS,
            grouping: [DAY],
            levels: [0],
          }),
        ).toStrictEqual([]);
      });

      it("picks a root alone as its own children", () => {
        expect(
          replaceGroupRun(["tag:type"], {
            fields: FIELDS,
            grouping: [WEEKDAY, DAY],
            levels: [0],
          }),
        ).toStrictEqual([{ field: "tag:type" }, DAY]);
      });
    });

    describe(createGroupHandlers, () => {
      const DEFAULT = {
        fields: FIELDS,
        grouping: [],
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

        applyValues(["major"]);

        expect(onGroupingChange).toHaveBeenCalledWith([
          { field: "tag:type", tags: ["major"] },
        ]);
      });

      it("edits the levels of a grouping that is not the default", () => {
        const onGroupingChange =
          vi.fn<(grouping: EventGroupLevelInput[]) => void>();
        const { applyValues } = createGroupHandlers({
          ...DEFAULT,
          grouping: [DAY],
          isDefaultGrouping: false,
          onGroupingChange,
        });

        applyValues([]);

        expect(onGroupingChange).toHaveBeenCalledTimes(1);
      });
    });

    describe("replaceGroupRun appending", () => {
      it("adds the ticked tags at the end when the facet holds no level", () => {
        expect(
          replaceGroupRun(["sun"], {
            fields: FIELDS,
            grouping: [DAY],
            levels: [],
          }),
        ).toStrictEqual([DAY, { field: "tag:body", tags: ["sun"] }]);
      });
    });
  });
});
