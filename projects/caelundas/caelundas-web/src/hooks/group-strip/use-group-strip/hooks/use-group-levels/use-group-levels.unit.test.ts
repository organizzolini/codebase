import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import { INITIAL_TABLE_GROUPS } from "../../../../../components/layouts/layout-database-table/components/table-groups-provider/table-groups-provider.constants";
import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";

import { useGroupLevels } from "./use-group-levels";

import type { TableGroupsValue } from "../../../../../components/layouts/layout-database-table/components/table-groups-provider/table-groups-provider.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";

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
        note: "Two bodies",
        path: "Aspect",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major Aspect",
        path: "Aspect / Major Aspect",
      }),
      facetValue({
        count: 1,
        depth: 3,
        id: "conjunct",
        name: "Conjunct",
        path: "Aspect / Major Aspect / Conjunct",
      }),
      facetValue({
        count: 1,
        depth: 1,
        id: "ingress",
        name: "Ingress",
        path: "Ingress",
      }),
    ],
  }),
  ...DERIVED_FACETS,
]);
const TYPE: EventGroupLevelInput = { field: "tag:type" };
const DAY: EventGroupLevelInput = { field: "day" };
const IN_ASPECT: EventGroupLevelInput = { field: "tag:type", parent: "aspect" };
const IN_MAJOR: EventGroupLevelInput = { field: "tag:type", parent: "major" };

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

      it("ticks nothing for no grouping", () => {
        expect(toGroupValue([], FIELDS)).toStrictEqual([]);
      });

      it("ticks the tags a level makes a group of each", () => {
        expect(
          toGroupValue(
            [{ field: "tag:type", tags: ["ingress", "conjunct"] }],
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
            { field: "tag:type", tags: ["ingress", "conjunct"] },
            FIELDS,
          ),
        ).toBe("Type › Conjunct, Ingress");
        expect(
          labelGroupLevel({ field: "tag:type", tags: ["gone"] }, FIELDS),
        ).toBe("Type");
      });

      it("names a level by its id when the field is gone", () => {
        expect(labelGroupLevel({ field: "retired" }, FIELDS)).toBe("retired");
      });
    });

    describe(getCollapseHandlers, () => {
      it("acts on the levels given and no others", () => {
        const collapseAll = vi.fn();
        const handlers = getCollapseHandlers(
          "table",
          {
            canCollapse: (levels) => levels.includes(1),
            canExpand: () => false,
            collapseAll,
            dispatch: () => {},
            expandAll: () => {},
            provided: true,
            state: INITIAL_TABLE_GROUPS,
          },
          [1, 2],
        );

        handlers.onCollapseAll?.();

        expect(collapseAll).toHaveBeenCalledWith([1, 2], undefined);
      });

      const groups = (
        overrides: Partial<TableGroupsValue>,
      ): TableGroupsValue => ({
        canCollapse: () => false,
        canExpand: () => false,
        collapseAll: () => {},
        dispatch: () => {},
        expandAll: () => {},
        provided: true,
        state: INITIAL_TABLE_GROUPS,
        ...overrides,
      });

      it("offers Collapse all and Expand all in the Charts and Totals too", () => {
        for (const layout of ["charts", "totals"] as const) {
          const handlers = getCollapseHandlers(
            layout,
            groups({ canCollapse: () => true, canExpand: () => true }),
            [0],
          );

          expect(handlers.onCollapseAll).toBeDefined();
          expect(handlers.onExpandAll).toBeDefined();
        }
      });

      it.each([
        ["week", true, true, false, false],
        ["table", true, false, true, false],
        ["table", false, true, false, true],
        ["table", true, true, true, true],
        ["timeline", true, true, true, true],
        ["month", true, true, false, false],
      ] as const)(
        "offers on the %s, can collapse %s and can expand %s: collapse %s, expand %s",
        (layout, canCollapse, canExpand, collapses, expands) => {
          const handlers = getCollapseHandlers(
            layout,
            groups({
              canCollapse: () => canCollapse,
              canExpand: () => canExpand,
            }),
            [0],
          );

          expect(handlers.onCollapseAll !== undefined).toBe(collapses);
          expect(handlers.onExpandAll !== undefined).toBe(expands);
        },
      );

      it("judges the Charts and Totals by no group open until a group is opened or closed", () => {
        const canCollapse = vi.fn<(levels: readonly number[]) => boolean>();
        const expandAll = vi.fn();

        for (const layout of ["charts", "totals"] as const) {
          const handlers = getCollapseHandlers(
            layout,
            groups({ canCollapse, canExpand: () => true, expandAll }),
            [0],
          );

          handlers.onExpandAll?.();
        }

        expect(canCollapse).toHaveBeenCalledTimes(2);

        for (const call of [
          ...canCollapse.mock.calls,
          ...expandAll.mock.calls,
        ]) {
          expect(call[1]).toStrictEqual(new Set());
        }
      });

      it("judges them by the groups open once one has been opened or closed", () => {
        const canCollapse = vi.fn<(levels: readonly number[]) => boolean>();

        getCollapseHandlers(
          "charts",
          groups({
            canCollapse,
            state: { ...INITIAL_TABLE_GROUPS, touched: true },
          }),
          [0],
        );

        expect(canCollapse).toHaveBeenCalledWith([0], undefined);
      });
    });
  });
});
