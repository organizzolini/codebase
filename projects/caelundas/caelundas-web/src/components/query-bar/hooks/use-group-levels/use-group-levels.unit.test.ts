import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../testing/calendar/calendar-builders";
import { INITIAL_LAYOUT_GROUPS } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { createEventGroupFields } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useGroupLevels } from "./use-group-levels";

import type { EventGroupLevelInput } from "../../../calendar-frame/events-api.types";
import type { LayoutGroupsValue } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";

const { getCollapseHandlers, labelGroupLevel, toGroupValue } = renderHook(() =>
  useGroupLevels(),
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
const TYPE: EventGroupLevelInput = { field: "type" };
const DAY: EventGroupLevelInput = { field: "day" };
const IN_ASPECT: EventGroupLevelInput = { field: "type", parent: "aspect" };
const IN_MAJOR: EventGroupLevelInput = { field: "type", parent: "major" };

describe(useGroupLevels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupLevels());

    expect(result.current).toStrictEqual({
      createTagParent: expect.any(Function),
      getCollapseHandlers: expect.any(Function),
      getGroupHint: expect.any(Function),
      hasGroupRows: expect.any(Function),
      labelGroupLevel: expect.any(Function),
      toGroupValue: expect.any(Function),
    });
  });

  describe("group-strip utilities", () => {
    describe(toGroupValue, () => {
      it("ticks nothing for the default", () => {
        expect(toGroupValue([TYPE], FIELDS, true)).toStrictEqual([]);
      });

      it("ticks each level's tags, the tags beneath the parent or root of an older level, or its derived field", () => {
        expect(toGroupValue([DAY, TYPE, IN_ASPECT], FIELDS)).toStrictEqual([
          "day",
          "aspect",
          "ingress",
          "major",
        ]);
      });

      it("keeps a root with no tags beneath apart from its root tag's row", () => {
        const fields = createEventGroupFields([
          facet({ id: "moon", name: "Moon", values: [] }),
        ]);

        expect(toGroupValue([{ field: "moon" }], fields)).toStrictEqual([
          "level:moon",
        ]);
      });

      it("ticks nothing for no grouping", () => {
        expect(toGroupValue([], FIELDS)).toStrictEqual([]);
      });

      it("ticks the tags a level makes a group of each", () => {
        expect(
          toGroupValue(
            [{ field: "type", tags: ["ingress", "conjunct"] }],
            FIELDS,
          ),
        ).toStrictEqual(["ingress", "conjunct"]);
      });
    });

    describe(labelGroupLevel, () => {
      it("names a level by its field, then the tag it groups by the children of", () => {
        expect(labelGroupLevel(TYPE, FIELDS)).toBe("Type");
        expect(labelGroupLevel(IN_ASPECT, FIELDS)).toBe("Type › Aspect");
        expect(labelGroupLevel(IN_MAJOR, FIELDS)).toBe("Type › Major Aspect");
      });

      it("names a level of picked tags by the tags", () => {
        expect(
          labelGroupLevel(
            { field: "type", tags: ["ingress", "conjunct"] },
            FIELDS,
          ),
        ).toBe("Type › Conjunct, Ingress");
        expect(labelGroupLevel({ field: "type", tags: ["gone"] }, FIELDS)).toBe(
          "Type",
        );
      });

      it("names a level by its id when the field is gone", () => {
        expect(labelGroupLevel({ field: "retired" }, FIELDS)).toBe("retired");
      });
    });

    describe(getCollapseHandlers, () => {
      it("acts on the levels given and no others", () => {
        const collapseAll = vi.fn();
        const handlers = getCollapseHandlers(
          {
            canCollapse: (levels) => levels.includes(1),
            canExpand: () => false,
            collapseAll,
            dispatch: () => {},
            expandAll: () => {},
            provided: true,
            state: INITIAL_LAYOUT_GROUPS,
          },
          [1, 2],
        );

        handlers.onCollapseAll?.();

        expect(collapseAll).toHaveBeenCalledWith([1, 2]);
      });

      const groups = (
        overrides: Partial<LayoutGroupsValue>,
      ): LayoutGroupsValue => ({
        canCollapse: () => false,
        canExpand: () => false,
        collapseAll: () => {},
        dispatch: () => {},
        expandAll: () => {},
        provided: true,
        state: INITIAL_LAYOUT_GROUPS,
        ...overrides,
      });

      it.each([
        [true, false],
        [false, true],
        [true, true],
        [false, false],
      ])(
        "offers what the groups allow, whatever the layout: collapse %s, expand %s",
        (canCollapse, canExpand) => {
          const handlers = getCollapseHandlers(
            groups({
              canCollapse: () => canCollapse,
              canExpand: () => canExpand,
            }),
            [0],
          );

          expect(handlers.onCollapseAll !== undefined).toBe(canCollapse);
          expect(handlers.onExpandAll !== undefined).toBe(canExpand);
        },
      );
    });
  });
});
