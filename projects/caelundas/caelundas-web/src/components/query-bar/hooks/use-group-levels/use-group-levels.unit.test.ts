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
    id: "body",
    name: "Body",
    values: [
      facetValue({ count: 2, id: "body_mars", name: "Mars" }),
      facetValue({ count: 1, id: "body_moon", name: "Moon" }),
    ],
  }),
  ...DERIVED_FACETS,
]);
const BODY: EventGroupLevelInput = { field: "tag:body" };

describe(useGroupLevels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupLevels());

    expect(result.current).toStrictEqual({
      getCollapseHandlers: expect.any(Function),
      getGroupHint: expect.any(Function),
      hasGroupRows: expect.any(Function),
      labelGroupLevel: expect.any(Function),
      toGroupValue: expect.any(Function),
    });
  });

  describe("group-strip utilities", () => {
    describe(toGroupValue, () => {
      it("ticks a whole field by its one key, and a derived field by its id", () => {
        expect(toGroupValue([{ field: "day" }, BODY])).toStrictEqual([
          "day",
          "body",
        ]);
      });

      it("ticks the values a level picks", () => {
        expect(
          toGroupValue([{ field: "tag:body", tags: ["body_mars"] }]),
        ).toStrictEqual(["body_mars"]);
      });

      it("ticks nothing for no grouping", () => {
        expect(toGroupValue([])).toStrictEqual([]);
      });
    });

    describe(labelGroupLevel, () => {
      it("names a whole field by the field alone, never a count of values", () => {
        expect(labelGroupLevel(BODY, FIELDS)).toBe("Body");
      });

      it("names a level of picked values by the values, in rank order", () => {
        expect(
          labelGroupLevel(
            { field: "tag:body", tags: ["body_moon", "body_mars"] },
            FIELDS,
          ),
        ).toBe("Body › Mars, Moon");
        expect(
          labelGroupLevel({ field: "tag:body", tags: ["gone"] }, FIELDS),
        ).toBe("Body");
      });

      it("names a level by its id when the field is gone", () => {
        expect(labelGroupLevel({ field: "retired" }, FIELDS)).toBe("retired");
      });
    });

    describe(getCollapseHandlers, () => {
      it("acts on the levels given and no others", () => {
        const collapseAll = vi.fn<() => void>();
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
