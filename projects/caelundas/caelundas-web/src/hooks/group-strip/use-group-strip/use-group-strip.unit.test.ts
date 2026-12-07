import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";
import { INITIAL_TABLE_GROUPS } from "../../../components/layouts/table/components/table-groups-provider/table-groups-provider.constants";
import { createEventGroupFields } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";

import { useGroupStrip } from "./use-group-strip";

import type { TableGroupsValue } from "../../../components/layouts/table/components/table-groups-provider/table-groups-provider.types";
import type { EventGroupLevel } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

const { createGroupItems, getCollapseHandlers, labelGroupLevel, toGroupValue } =
  renderHook(() => useGroupStrip()).result.current;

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
]);
const BRANCHES = { flag: "isGroupable", leaves: false } as const;
const TYPE: EventGroupLevel = { field: "tag:type" };
const DAY: EventGroupLevel = { field: "day" };
const IN_ASPECT: EventGroupLevel = { field: "tag:type", parent: "aspect" };
const IN_MAJOR: EventGroupLevel = { field: "tag:type", parent: "major" };

describe(useGroupStrip, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupStrip());

    expect(result.current).toStrictEqual({
      createGroupItems: expect.any(Function),
      createTagParent: expect.any(Function),
      getCollapseHandlers: expect.any(Function),
      getGroupHint: expect.any(Function),
      hasGroupRows: expect.any(Function),
      labelGroupLevel: expect.any(Function),
      toGroupValue: expect.any(Function),
    });
  });

  describe("group-strip utilities", () => {
    describe(createGroupItems, () => {
      it("nests only the tags with tags beneath them, and leaves a derived field a leaf", () => {
        const items = createGroupItems(FIELDS, BRANCHES);
        const type = items[0]?.children?.find(
          (item) => item.value === "tag:type",
        );
        const day = items
          .flatMap((item) => item.children ?? [])
          .find((item) => item.value === "day");

        expect(type?.children?.map((child) => child.value)).toStrictEqual([
          "aspect",
        ]);
        expect(
          type?.children?.[0]?.children?.map((child) => child.value),
        ).toStrictEqual(["major"]);
        expect(day?.children).toBeUndefined();
        expect(day?.icon).toBeDefined();
      });

      it("lists a branch under two parents once, so a level groups by it once", () => {
        const value = (
          id: string,
          depth: number,
          path: string,
        ): Parameters<
          typeof createEventGroupFields
        >[0][number]["values"][number] =>
          facetValue({
            count: 1,
            depth,
            id,
            name: path.split(" / ").at(-1) ?? path,
            path,
          });
        const shared = createEventGroupFields([
          facet({
            id: "body",
            name: "Body",
            values: [
              value("planet", 1, "Planet"),
              value("inner", 2, "Planet / Inner"),
              value("venus", 3, "Planet / Inner / Venus"),
              value("tradition", 1, "Tradition"),
              value("inner", 2, "Tradition / Inner"),
              value("venus", 3, "Tradition / Inner / Venus"),
            ],
          }),
        ]);
        const [body] = createGroupItems(shared, BRANCHES)[0]?.children ?? [];

        expect(body?.children?.map((child) => child.value)).toStrictEqual([
          "planet",
          "tradition",
        ]);
        expect(
          body?.children?.[0]?.children?.map((child) => child.value),
        ).toStrictEqual(["inner"]);
        expect(body?.children?.[1]?.children).toBeUndefined();
      });

      it("describes a tag by its note and event count, and a bare one by its count", () => {
        const [item] = createGroupItems(FIELDS)[0]?.children ?? [];
        const [aspect] = item?.children ?? [];

        expect(aspect?.description).toBe("Two bodies · 2 events");
        expect(aspect?.children?.[0]?.description).toBe("1 event");
      });

      it("draws a tag's icon beside its name", () => {
        const fields = createEventGroupFields([
          facet({
            icon: "orbit",
            id: "body",
            name: "Body",
            values: [
              facetValue({
                count: 1,
                depth: 1,
                icon: "sun",
                id: "star",
                name: "Star",
                path: "Star",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "sun",
                name: "Sun",
                path: "Star / Sun",
              }),
            ],
          }),
        ]);
        const [item] = createGroupItems(fields)[0]?.children ?? [];

        expect(item?.icon).toBeDefined();
        expect(item?.children?.[0]?.icon).toBeDefined();
      });

      it("offers a root whose tags are all leaves with no children", () => {
        const fields = createEventGroupFields([
          facet({
            id: "body",
            name: "Body",
            values: [
              facetValue({
                count: 1,
                depth: 1,
                id: "sun",
                name: "Sun",
                path: "Sun",
              }),
            ],
          }),
        ]);
        const [item] = createGroupItems(fields, BRANCHES)[0]?.children ?? [];

        expect(item?.children).toBeUndefined();
      });

      it("holds every tag root under a Tag row first, before the derived fields", () => {
        const items = createGroupItems(FIELDS);

        expect(items[0]?.label).toBe("Tag");
        expect(items[0]?.value).toBe("tag:*");
        expect(items[0]?.icon).toBeDefined();
        expect(items[0]?.children?.map((child) => child.value)).toStrictEqual([
          "tag:type",
        ]);
        expect(
          items.slice(1).every((item) => !item.value.startsWith("tag:")),
        ).toBe(true);
      });

      it("puts Start and End folders beneath the Temporality root, after its tags", () => {
        const fields = createEventGroupFields([
          facet({
            id: "temporality",
            name: "Temporality",
            values: [
              facetValue({
                count: 1,
                depth: 1,
                id: "perfective",
                name: "Perfective",
                path: "Perfective",
              }),
            ],
          }),
        ]);
        const items = createGroupItems(fields);
        const temporality = items[0]?.children?.[0];
        const [perfective, start, end] = temporality?.children ?? [];

        expect(items).toHaveLength(1);
        expect(perfective?.value).toBe("perfective");
        expect([start?.label, end?.label]).toStrictEqual(["Start", "End"]);
        expect(start?.data).toStrictEqual({ folder: true });
        expect(start?.children?.map((child) => child.label)).toContain("Month");
        expect(end?.children?.map((child) => child.value)).toContain(
          "end-month",
        );
      });

      it("leaves Start and End at the top when there is no Temporality root", () => {
        const items = createGroupItems(FIELDS);

        expect(items.map((item) => item.label)).toStrictEqual([
          "Tag",
          "Start",
          "End",
        ]);
      });

      it("has no Tag row where there are no tag roots", () => {
        expect(
          createGroupItems(
            FIELDS.filter((field) => !field.id.startsWith("tag:")),
          ).some((item) => item.value === "tag:*"),
        ).toBe(false);
      });
    });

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
