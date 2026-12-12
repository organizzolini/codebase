import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTableGroups } from "../use-table-groups/use-table-groups";

import { useTable } from "./use-table";

const ALL_MENUS = {
  isFilterable: true,
  isGroupable: true,
  isSelectable: true,
  isSortable: true,
} as const;

import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { DateRangeValue } from "../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

const {
  createTableNavigation,
  getCellText,
  getColumnWidth,
  getTableWidth,
  getTagCellEntries,
  resolveColumns,
  toggleExpanded,
  toTableRows,
} = renderHook(() => useTable()).result.current;
const {
  countGroupValues,
  getGroupCounts,
  keepListedGroups,
  listFirstPath,
  listGroupIds,
  listGroupLevels,
  toResetKey,
} = renderHook(() => useTableGroups()).result.current;

function group(
  id: string,
  options: Readonly<{
    children?: EventGroupNode[];
    events?: CalendarEventRecord[];
  }>,
): EventGroupNode {
  const events = options.events ?? [];

  return {
    children: options.children ?? [],
    count: events.length,
    events,
    id,
    key: id,
    label: id,
    level: 0,
    path: [id],
  };
}

function record(id: string, start: string): CalendarEventRecord {
  const at = new Date(start);

  return {
    color: null,
    durationMinutes: 0,
    end: new Date(at.getTime() + 3_600_000),
    groups: [],
    id,
    name: `Event ${id}`,
    note: "",
    start: at,
    tags: [
      { depth: 0, id: "aspect", name: "Aspect", path: "Aspect" },
      { depth: 1, id: "simple", name: "Simple", path: "Aspect / Simple" },
      {
        depth: 2,
        id: "major",
        name: "Major",
        path: "Aspect / Simple / Major",
      },
    ],
    timezone: "UTC",
  };
}

const FIELDS: EventGroupField[] = [
  {
    description: "",
    id: "tag:aspect",
    label: "Aspect",
    levels: [],
    menus: ALL_MENUS,
    nodes: [
      {
        count: 1,
        depth: 1,
        id: "simple",
        name: "Simple",
        parentId: null,
        path: "Simple",
      },
    ],
    options: [],
    values: [],
  },
];
const TAG_COLUMN: TableColumn = {
  id: "tag:aspect",
  kind: "tag",
  label: "Aspect",
  prefix: "Aspect",
};

describe(useTable, () => {
  describe(getCellText, () => {
    const event = record("a", "2026-03-04T10:00:00.000Z");

    it("shows an event's name", () => {
      expect(
        getCellText(event, { id: "name", kind: "name", label: "Name" }, "UTC"),
      ).toBe("Event a");
    });

    it("writes the duration in its largest units, or Instant when it lasts no time", () => {
      const duration = {
        id: "duration",
        kind: "duration",
        label: "Duration",
      } as const;

      expect(
        getCellText({ ...event, durationMinutes: 60 }, duration, "UTC"),
      ).toBe("1 h");
      expect(
        getCellText({ ...event, durationMinutes: 200 }, duration, "UTC"),
      ).toBe("3 h 20 min");
      expect(
        getCellText({ ...event, durationMinutes: 0 }, duration, "UTC"),
      ).toBe("Instant");
    });

    it("writes the start and end in the data's zone", () => {
      const start = getCellText(
        event,
        { id: "start", kind: "start", label: "Start" },
        "UTC",
      );
      const end = getCellText(
        event,
        { id: "end", kind: "end", label: "End" },
        "UTC",
      );
      const eastern = getCellText(
        event,
        { id: "start", kind: "start", label: "Start" },
        "America/New_York",
      );

      expect(start).toBe("Mar 4, 2026, 10:00 AM");
      expect(end).toBe("Mar 4, 2026, 11:00 AM");
      expect(eastern).toBe("Mar 4, 2026, 5:00 AM");
    });

    it("names the tags beneath a tag column's path, by their path past it", () => {
      expect(getCellText(event, TAG_COLUMN, "UTC")).toBe(
        "Simple, Simple / Major",
      );
      expect(
        getCellText(event, { ...TAG_COLUMN, prefix: "Aspect / Simple" }, "UTC"),
      ).toBe("Major");
    });

    it("shows nothing when the event has no tag there", () => {
      expect(getCellText(event, { ...TAG_COLUMN, prefix: "Body" }, "UTC")).toBe(
        "",
      );
    });
  });

  describe(resolveColumns, () => {
    it("is the name and times when no ids are given", () => {
      expect(
        resolveColumns(undefined, FIELDS).map((column) => column.id),
      ).toStrictEqual(["name", "start", "end"]);
      expect(
        resolveColumns([], FIELDS).map((column) => column.id),
      ).toStrictEqual(["name", "start", "end"]);
    });

    it("keeps the order of the ids and names a tag root or a tag", () => {
      expect(
        resolveColumns(["simple", "tag:aspect", "end"], FIELDS),
      ).toStrictEqual([
        {
          id: "simple",
          kind: "tag",
          label: "Aspect › Simple",
          name: "Simple",
          prefix: "Aspect / Simple",
        },
        TAG_COLUMN,
        {
          icon: "calendar-arrow-up",
          id: "end",
          kind: "end",
          label: "End",
        },
      ]);
    });

    it("leaves out an id the data does not have", () => {
      expect(
        resolveColumns(["gone", "name"], FIELDS).map((column) => column.id),
      ).toStrictEqual(["name"]);
    });
  });

  describe(toTableRows, () => {
    const early = record("early", "2026-03-01T10:00:00.000Z");
    const late = record("late", "2026-03-09T10:00:00.000Z");

    it("lists the events by start when there are no groups", () => {
      const rows = toTableRows([], [late, early], { expanded: new Set() });

      expect(rows.map((row) => row.id)).toStrictEqual(["early", "late"]);
      expect(rows.every((row) => row.kind === "event" && row.depth === 0)).toBe(
        true,
      );
    });

    it("lists each group, then its events one deeper", () => {
      const rows = toTableRows(
        [group("a", { events: [early] }), group("b", { events: [late] })],
        [early, late],
        { expanded: new Set(["a", "b"]) },
      );

      expect(rows.map((row) => [row.kind, row.depth, row.id])).toStrictEqual([
        ["group", 0, "a"],
        ["event", 1, "a|early"],
        ["group", 0, "b"],
        ["event", 1, "b|late"],
      ]);
    });

    it("lists the sub-groups of a group, depth first, in order", () => {
      const rows = toTableRows(
        [
          group("a", {
            children: [
              group("a1", { events: [early] }),
              group("a2", { events: [late] }),
            ],
          }),
        ],
        [early, late],
        { expanded: new Set(["a", "a1", "a2"]) },
      );

      expect(rows.map((row) => row.id)).toStrictEqual([
        "a",
        "a1",
        "a1|early",
        "a2",
        "a2|late",
      ]);
      expect(rows.map((row) => row.depth)).toStrictEqual([0, 1, 2, 1, 2]);
    });

    it("adds only the header of a group that is not open, and no row beneath it", () => {
      const rows = toTableRows(
        [group("a", { events: [early] }), group("b", { events: [late] })],
        [early, late],
        { expanded: new Set(["b"]) },
      );

      expect(rows.map((row) => row.id)).toStrictEqual(["a", "b", "b|late"]);
      expect(rows[0]).toMatchObject({ expanded: false, kind: "group" });
    });
  });

  describe(createTableNavigation, () => {
    const navigation = {
      anchor: new Date("2026-03-10T12:00:00.000Z"),
      timeZone: "UTC",
    };

    it("titles the days listed, the whole month without a last day", () => {
      expect(createTableNavigation(navigation).title).toBe(
        "2026-03-01 – 2026-03-31",
      );
      expect(
        createTableNavigation({ ...navigation, lastDay: "2026-03-19" }).title,
      ).toBe("2026-03-10 – 2026-03-19");
    });

    it("steps a whole month to the next and the previous", () => {
      const onRangeChange = vi.fn<(range: DateRangeValue) => void>();
      const stepped = createTableNavigation({ ...navigation, onRangeChange });

      stepped.next();
      stepped.prev();

      expect(onRangeChange.mock.calls).toStrictEqual([
        [{ from: "2026-04-01", to: "2026-04-30" }],
        [{ from: "2026-02-01", to: "2026-02-28" }],
      ]);
    });

    it("steps a range by its own length", () => {
      const onRangeChange = vi.fn<(range: DateRangeValue) => void>();
      const stepped = createTableNavigation({
        ...navigation,
        lastDay: "2026-03-19",
        onRangeChange,
      });

      stepped.next();
      stepped.prev();

      expect(onRangeChange.mock.calls).toStrictEqual([
        [{ from: "2026-03-20", to: "2026-03-29" }],
        [{ from: "2026-02-28", to: "2026-03-09" }],
      ]);
    });

    it("goes to the month of today, or to a range of the same length from today", () => {
      vi.useFakeTimers({ now: new Date("2026-06-15T12:00:00.000Z") });
      const onRangeChange = vi.fn<(range: DateRangeValue) => void>();

      createTableNavigation({ ...navigation, onRangeChange }).today();
      createTableNavigation({
        ...navigation,
        lastDay: "2026-03-19",
        onRangeChange,
      }).today();
      vi.useRealTimers();

      expect(onRangeChange.mock.calls).toStrictEqual([
        [{ from: "2026-06-01", to: "2026-06-30" }],
        [{ from: "2026-06-15", to: "2026-06-24" }],
      ]);
    });

    it("moves nothing without a handler", () => {
      expect(() => {
        createTableNavigation(navigation).next();
      }).not.toThrow();
    });
  });

  describe("paging", () => {
    const many = Array.from({ length: 250 }, (_value, index) =>
      record(`e${String(index)}`, "2026-03-04T10:00:00.000Z"),
    );
    const positions = (rows: ReturnType<typeof toTableRows>): number[] =>
      rows.flatMap((row) => (row.kind === "event" ? [row.position] : []));

    it("shows every event of an ungrouped list: the API cut it to a page", () => {
      const rows = toTableRows([], many, { expanded: new Set() });

      expect(rows).toHaveLength(250);
      expect(rows.every((row) => row.kind === "event")).toBe(true);
    });

    it("numbers an ungrouped list from where its page starts", () => {
      const rows = toTableRows([], many.slice(0, 3), {
        expanded: new Set(),
        firstPosition: 101,
      });

      expect(positions(rows)).toStrictEqual([101, 102, 103]);
    });

    it("numbers each event by its place in its group, from 1", () => {
      const rows = toTableRows(
        [
          group("a", { events: many.slice(0, 3) }),
          group("b", { events: many.slice(3, 5) }),
        ],
        many,
        { expanded: new Set(["a", "b"]), firstPosition: 101 },
      );

      expect(positions(rows)).toStrictEqual([1, 2, 3, 1, 2]);
    });

    it("shows a page of each leaf group, a row at the depth of its events for the rest", () => {
      const rows = toTableRows(
        [
          group("a", { events: many.slice(0, 130) }),
          group("b", { events: many.slice(130, 250) }),
        ],
        many,
        { expanded: new Set(["a", "b"]) },
      );

      expect(rows.filter((row) => row.kind === "more")).toStrictEqual([
        {
          depth: 1,
          groupId: "a",
          id: "a|more",
          kind: "more",
          next: 30,
          remaining: 30,
          shown: 100,
          total: 130,
        },
        {
          depth: 1,
          groupId: "b",
          id: "b|more",
          kind: "more",
          next: 20,
          remaining: 20,
          shown: 100,
          total: 120,
        },
      ]);
      expect(rows.filter((row) => row.kind === "event")).toHaveLength(200);
    });

    it("counts what the more row has left from the group's own count, which the API gave", () => {
      const rows = toTableRows(
        [{ ...group("a", { events: many.slice(0, 120) }), count: 130 }],
        many,
        { expanded: new Set(["a"]) },
      );

      expect(rows.find((row) => row.kind === "more")).toMatchObject({
        remaining: 30,
        total: 130,
      });
    });

    it("shows what a group's own Show more row loaded, and no row when all show", () => {
      const rows = toTableRows([group("a", { events: many })], many, {
        expanded: new Set(["a"]),
        limits: new Map([["a", 250]]),
      });

      expect(rows.filter((row) => row.kind === "event")).toHaveLength(250);
      expect(rows.some((row) => row.kind === "more")).toBe(false);
    });

    it("pages the leaves of nested groups, not the groups holding them", () => {
      const rows = toTableRows(
        [group("a", { children: [group("a1", { events: many })] })],
        many,
        {
          expanded: new Set(["a", "a1"]),
        },
      );

      expect(
        rows.map((row) => row.kind).filter((kind) => kind !== "event"),
      ).toStrictEqual(["group", "group", "more"]);
      expect(rows.at(-1)).toMatchObject({
        depth: 2,
        groupId: "a1",
        remaining: 150,
      });
    });
  });

  describe(toggleExpanded, () => {
    it("opens a closed group and closes an open one, leaving the input as it was", () => {
      const none = new Set<string>();
      const open = toggleExpanded(none, "a");

      expect([...open]).toStrictEqual(["a"]);
      expect([...toggleExpanded(open, "a")]).toStrictEqual([]);
      expect(none.size).toBe(0);
    });
  });

  describe(listFirstPath, () => {
    it("is the first group at each level, down the first branch", () => {
      const path = listFirstPath([
        group("a", {
          children: [
            group("a1", { children: [group("a1x", {}), group("a1y", {})] }),
            group("a2", {}),
          ],
        }),
        group("b", { children: [group("b1", {})] }),
      ]);

      expect(path).toStrictEqual(["a", "a1", "a1x"]);
    });

    it("is empty when there are no groups", () => {
      expect(listFirstPath([])).toStrictEqual([]);
    });
  });

  describe(listGroupIds, () => {
    it("names every group at every level, so a group inside a closed one counts", () => {
      const ids = listGroupIds([
        group("b", {}),
        group("a", { children: [group("a1", {}), group("a2", {})] }),
      ]);

      expect(ids).toStrictEqual(["a", "a1", "a2", "b"]);
    });

    it("is empty when there are no groups", () => {
      expect(listGroupIds([])).toStrictEqual([]);
    });
  });

  describe(listGroupLevels, () => {
    it("gives each group's level in the order of the sorted ids", () => {
      const inner = { ...group("a1", {}), level: 1 };

      expect(
        listGroupLevels([group("b", {}), group("a", { children: [inner] })]),
      ).toStrictEqual([0, 1, 0]);
    });
  });

  describe(getTagCellEntries, () => {
    const event = record("a", "2026-03-04T10:00:00.000Z");

    it("lists the tags beneath a path, not the tag at it", () => {
      expect(getTagCellEntries(event, "Aspect / Simple")).toStrictEqual([
        { id: "major", label: "Major" },
      ]);
    });

    it("is empty when no tag lies beneath the path", () => {
      expect(getTagCellEntries(event, "Body")).toStrictEqual([]);
    });
  });

  describe(keepListedGroups, () => {
    const groups = [group("a", {}), group("b", {}), group("c", {})];

    it("keeps every group when the API listed none", () => {
      expect(keepListedGroups(groups, null)).toStrictEqual(groups);
      expect(keepListedGroups(groups, undefined)).toStrictEqual(groups);
    });

    it("takes each kept group's count, at every level, from the API", () => {
      const inner = { ...group("a1", {}), count: 1 };
      const kept = keepListedGroups(
        [{ ...group("a", { children: [inner] }), count: 1 }, group("b", {})],
        [{ children: [{ count: 7, id: "a1" }], count: 9, id: "a" }],
      );

      expect(kept.map((node) => node.count)).toStrictEqual([9]);
      expect(kept[0]?.children[0]?.count).toBe(7);
    });

    it("keeps nothing when the API listed an empty page", () => {
      expect(keepListedGroups(groups, [])).toStrictEqual([]);
    });

    it("keeps only the groups the API put on the page, in the order built", () => {
      expect(
        keepListedGroups(groups, [{ id: "c" }, { id: "a" }]).map(
          (node) => node.id,
        ),
      ).toStrictEqual(["a", "c"]);
    });
  });

  describe(toResetKey, () => {
    const data = {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      first: "2026-03-01",
      grouping: [{ field: "tag:type" }],
      idsKey: "a",
      last: "2026-03-31",
      listed: [record("a", "2026-03-04T10:00:00.000Z")],
      sort: undefined,
      timeZone: "UTC",
    };

    it("is the same for the same data made anew", () => {
      expect(
        toResetKey({
          ...data,
          anchor: new Date(data.anchor),
          grouping: [{ field: "tag:type" }],
          listed: [record("a", "2026-03-04T10:00:00.000Z")],
        }),
      ).toBe(toResetKey(data));
    });

    it("differs when the days, grouping, sort, zone, groups or events differ", () => {
      const key = toResetKey(data);

      expect(toResetKey({ ...data, first: "2026-03-02" })).not.toBe(key);
      expect(toResetKey({ ...data, last: "2026-03-30" })).not.toBe(key);
      expect(toResetKey({ ...data, grouping: [] })).not.toBe(key);
      expect(
        toResetKey({
          ...data,
          sort: [{ sortDirection: "ASC", sortKey: "NAME" }],
        }),
      ).not.toBe(key);
      expect(toResetKey({ ...data, timeZone: "America/New_York" })).not.toBe(
        key,
      );
      expect(toResetKey({ ...data, idsKey: "a|b" })).not.toBe(key);
      expect(toResetKey({ ...data, listed: [] })).not.toBe(key);
    });
  });

  describe(countGroupValues, () => {
    const node = group("g", {
      events: [
        record("a", "2026-03-04T10:00:00.000Z"),
        record("b", "2026-03-04T10:00:00.000Z"),
        record("c", "2026-03-05T10:00:00.000Z"),
      ],
    });

    it("is the group's own count for the name column, and none for the group column", () => {
      expect(
        countGroupValues(
          { ...node, count: 3 },
          { id: "name", kind: "name", label: "Name" },
          "UTC",
        ),
      ).toBe(3);
      expect(
        countGroupValues(
          node,
          { id: "group", kind: "group", label: "Group" },
          "UTC",
        ),
      ).toBe(0);
    });

    it("counts the distinct times of the events in the zone", () => {
      expect(
        countGroupValues(
          node,
          { id: "start", kind: "start", label: "Start" },
          "UTC",
        ),
      ).toBe(2);
    });

    it("counts the distinct tags beneath a tag column's path, none for a path with no tag", () => {
      expect(countGroupValues(node, TAG_COLUMN, "UTC")).toBe(2);
      expect(
        countGroupValues(node, { ...TAG_COLUMN, prefix: "Body" }, "UTC"),
      ).toBe(0);
    });
  });

  describe(getGroupCounts, () => {
    it("says a count for each column, in order", () => {
      const node = group("g", {
        events: [record("a", "2026-03-04T10:00:00.000Z")],
      });

      expect(
        getGroupCounts(
          { ...node, count: 1 },
          [
            { id: "group", kind: "group", label: "Group" },
            { id: "name", kind: "name", label: "Name" },
            { id: "start", kind: "start", label: "Start" },
          ],
          "UTC",
        ),
      ).toStrictEqual([0, 1, 1]);
    });
  });

  describe(getColumnWidth, () => {
    it("gives each kind of column its width in rem", () => {
      expect(
        getColumnWidth({
          icon: "hash",
          id: "number",
          kind: "number",
          label: "#",
        }),
      ).toBe("4rem");
    });
  });

  describe(getTableWidth, () => {
    it("fills the room, or adds the columns' widths up if more", () => {
      expect(
        getTableWidth([
          { icon: "hash", id: "number", kind: "number", label: "#" },
          { icon: "text", id: "name", kind: "name", label: "Name" },
        ]),
      ).toBe("max(100%, 24rem)");
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useTable());

    expect(result.current).toStrictEqual({
      createTableNavigation: expect.any(Function),
      formatCellTime: expect.any(Function),
      formatEventDuration: expect.any(Function),
      getCellText: expect.any(Function),
      getColumnWidth: expect.any(Function),
      getDayListing: expect.any(Function),
      getDayRange: expect.any(Function),
      getTableWidth: expect.any(Function),
      getTagCellEntries: expect.any(Function),
      isPositionColumn: expect.any(Function),
      isTimeColumn: expect.any(Function),
      resolveColumns: expect.any(Function),
      toggleExpanded: expect.any(Function),
      toTableRows: expect.any(Function),
    });
  });
});
