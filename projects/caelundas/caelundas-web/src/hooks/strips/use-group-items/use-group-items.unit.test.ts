import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  INITIAL_TABLE_GROUPS,
  TableGroupsContext,
} from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.constants";
import { createEventGroupFields } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";
import { useGroupStrip } from "../../query/use-group-strip/use-group-strip";
import { useGroupRows } from "../use-group-rows/use-group-rows";

import { useGroupItems } from "./use-group-items";

import type { TableGroupsValue } from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";
import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { EventGroupLevel } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupItemsDependencies } from "./use-group-items.types";
const {
  getCollapseHandlers,
  labelGroupLevel,
  toGrouping,
  toGroupingChange,
  toGroupValue,
} = renderHook(() => useGroupStrip()).result.current;

const toHandlers = (
  view: CalendarViewName,
  groups: TableGroupsValue,
  levels: readonly number[],
): ReturnType<typeof getCollapseHandlers> =>
  renderHook(() => useGroupStrip().getCollapseHandlers(view, levels), {
    wrapper: ({ children }) =>
      createElement(TableGroupsContext, { value: groups }, children),
  }).result.current;

const FIELDS = createEventGroupFields([
  {
    id: "type",
    name: "Type",
    values: [
      {
        count: 2,
        depth: 1,
        id: "aspect",
        name: "Aspect",
        note: "Two bodies",
        path: "Aspect",
      },
      {
        count: 1,
        depth: 2,
        id: "major",
        name: "Major Aspect",
        path: "Aspect / Major Aspect",
      },
      {
        count: 1,
        depth: 3,
        id: "conjunct",
        name: "Conjunct",
        path: "Aspect / Major Aspect / Conjunct",
      },
      { count: 1, depth: 1, id: "ingress", name: "Ingress", path: "Ingress" },
    ],
  },
]);
const BRANCHES = { flag: "isGroupable", leaves: false } as const;
const TYPE: EventGroupLevel = { field: "tag:type" };
const DAY: EventGroupLevel = { field: "day" };
const IN_ASPECT: EventGroupLevel = { field: "tag:type", parent: "aspect" };
const IN_MAJOR: EventGroupLevel = { field: "tag:type", parent: "major" };

const { createGroupItems } = renderHook(() =>
  useGroupItems(useGroupItemsDependencies()),
).result.current;

function useGroupItemsDependencies(): UseGroupItemsDependencies {
  const {
    describeTagItems,
    dropListedRows,
    nestTagItems,
    pickCandidates,
    toFieldItem,
    toTagItemRows,
  } = useGroupRows();

  return {
    describeTagItems,
    dropListedRows,
    nestTagItems,
    pickCandidates,
    toFieldItem,
    toTagItemRows,
  };
}

describe(useGroupItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGroupItems(useGroupItemsDependencies()),
    );

    expect(result.current).toStrictEqual({
      attachEdgeRows: expect.any(Function) as unknown,
      createGroupItems: expect.any(Function) as unknown,
    });
  });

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
      >[0][number]["values"][number] => ({
        count: 1,
        depth,
        id,
        name: path.split(" / ").at(-1) ?? path,
        path,
      });
      const shared = createEventGroupFields([
        {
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
        },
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
        {
          icon: "orbit",
          id: "body",
          name: "Body",
          values: [
            {
              count: 1,
              depth: 1,
              icon: "sun",
              id: "star",
              name: "Star",
              path: "Star",
            },
            {
              count: 1,
              depth: 2,
              id: "sun",
              name: "Sun",
              path: "Star / Sun",
            },
          ],
        },
      ]);
      const [item] = createGroupItems(fields)[0]?.children ?? [];

      expect(item?.icon).toBeDefined();
      expect(item?.children?.[0]?.icon).toBeDefined();
    });

    it("offers a root whose tags are all leaves with no children", () => {
      const fields = createEventGroupFields([
        {
          id: "body",
          name: "Body",
          values: [{ count: 1, depth: 1, id: "sun", name: "Sun", path: "Sun" }],
        },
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
        {
          id: "temporality",
          name: "Temporality",
          values: [
            {
              count: 1,
              depth: 1,
              id: "perfective",
              name: "Perfective",
              path: "Perfective",
            },
          ],
        },
      ]);
      const items = createGroupItems(fields);
      const temporality = items[0]?.children?.[0];
      const [perfective, start, end] = temporality?.children ?? [];

      expect(items).toHaveLength(1);
      expect(perfective?.value).toBe("perfective");
      expect([start?.label, end?.label]).toStrictEqual(["Start", "End"]);
      expect(start?.data).toStrictEqual({ folder: true });
      expect(start?.children?.map((child) => child.label)).toContain("Month");
      expect(end?.children?.map((child) => child.value)).toContain("end-month");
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
      const before: EventGroupLevel = { field: "tag:type", tags: ["ingress"] };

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
      const handlers = toHandlers(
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
      for (const view of ["charts", "totals"] as const) {
        const handlers = toHandlers(
          view,
          groups({ canCollapse: () => true, canExpand: () => true }),
          [0],
        );

        expect(handlers.onCollapseAll).toBeDefined();
        expect(handlers.onExpandAll).toBeDefined();
      }
    });

    it("offers neither in the views of days", () => {
      const handlers = toHandlers(
        "week",
        groups({ canCollapse: () => true, canExpand: () => true }),
        [0],
      );

      expect(handlers.onCollapseAll).toBeUndefined();
      expect(handlers.onExpandAll).toBeUndefined();
    });

    it("offers only Collapse all while no group is collapsed", () => {
      const handlers = toHandlers(
        "table",
        groups({ canCollapse: () => true }),
        [0],
      );

      expect(handlers.onCollapseAll).toBeDefined();
      expect(handlers.onExpandAll).toBeUndefined();
    });

    it("offers only Expand all while every group is collapsed", () => {
      const handlers = toHandlers(
        "table",
        groups({ canExpand: () => true }),
        [0],
      );

      expect(handlers.onCollapseAll).toBeUndefined();
      expect(handlers.onExpandAll).toBeDefined();
    });

    it("offers both while the groups are mixed", () => {
      const handlers = toHandlers(
        "table",
        groups({ canCollapse: () => true, canExpand: () => true }),
        [0],
      );

      expect(handlers.onCollapseAll).toBeDefined();
      expect(handlers.onExpandAll).toBeDefined();
    });

    it("offers them in the timeline too", () => {
      const handlers = toHandlers(
        "timeline",
        groups({ canCollapse: () => true, canExpand: () => true }),
        [0],
      );

      expect(handlers.onCollapseAll).toBeDefined();
      expect(handlers.onExpandAll).toBeDefined();
    });

    it("judges the Charts and Totals by no group open until a group is opened or closed", () => {
      const canCollapse = vi.fn<(levels: readonly number[]) => boolean>();
      const expandAll = vi.fn();

      for (const view of ["charts", "totals"] as const) {
        const handlers = toHandlers(
          view,
          groups({ canCollapse, canExpand: () => true, expandAll }),
          [0],
        );

        handlers.onExpandAll?.();
      }

      expect(canCollapse).toHaveBeenCalledTimes(2);

      for (const call of [...canCollapse.mock.calls, ...expandAll.mock.calls]) {
        expect(call[1]).toStrictEqual(new Set());
      }
    });

    it("judges them by the groups open once one has been opened or closed", () => {
      const canCollapse = vi.fn<(levels: readonly number[]) => boolean>();

      toHandlers(
        "charts",
        groups({
          canCollapse,
          state: { ...INITIAL_TABLE_GROUPS, touched: true },
        }),
        [0],
      );

      expect(canCollapse).toHaveBeenCalledWith([0], undefined);
    });

    it("offers neither where there are no rows to close", () => {
      expect(
        toHandlers(
          "month",
          groups({ canCollapse: () => true, canExpand: () => true }),
          [0],
        ),
      ).toStrictEqual({ onCollapseAll: undefined, onExpandAll: undefined });
    });
  });
});
