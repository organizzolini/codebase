import { describe, expect, it } from "vitest";

import {
  listLoadedGroups,
  toGroupNodes,
  toLevelRows,
  toTableQuery,
} from "./use-table-rows.utilities";

import type {
  LoadedGroup,
  PageData,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

const ONE_OF_TWO: PageData = { count: 2, limit: 1, page: 1, total: 2 };

function group(
  id: string,
  options: Readonly<Partial<LoadedGroup>> = {},
): LoadedGroup {
  return {
    children: null,
    columnCounts: [0, 2],
    count: 2,
    events: null,
    hasChildren: false,
    id,
    key: id,
    label: id,
    level: 0,
    ...options,
  };
}

function record(id: string): CalendarEventRecord {
  const at = new Date("2026-03-04T10:00:00.000Z");

  return {
    color: null,
    durationMinutes: 0,
    end: at,
    groups: [],
    id,
    name: id,
    note: "",
    start: at,
    tags: [],
    timezone: "UTC",
  };
}

const TREE = [
  group("a", {
    children: [group("a-x", { level: 1 }), group("a-y", { level: 1 })],
    hasChildren: true,
  }),
  group("b"),
];

describe("use-table-rows utilities", () => {
  describe(listLoadedGroups, () => {
    it("lists every group loaded at every level, with its level, in the tree's order", () => {
      expect(listLoadedGroups(TREE)).toStrictEqual({
        ids: ["a", "a-x", "a-y", "b"],
        levels: [0, 1, 1, 0],
      });
    });

    it("lists nothing when no group is loaded", () => {
      expect(listLoadedGroups([])).toStrictEqual({ ids: [], levels: [] });
    });
  });

  describe(toGroupNodes, () => {
    it("makes a node of each group, indexed by its id, with the nodes of its children", () => {
      const { index, roots } = toGroupNodes(TREE);

      expect(roots.map((node) => node.id)).toStrictEqual(["a", "b"]);
      expect(index.get("a")?.children.map((node) => node.id)).toStrictEqual([
        "a-x",
        "a-y",
      ]);
      expect(index.get("a-y")).toMatchObject({ count: 2, level: 1 });
    });
  });

  describe(toLevelRows, () => {
    const view = {
      colorEvents: (events: readonly CalendarEventRecord[]) => [...events],
      pages: new Map<string, PageData>(),
    };

    it("lists closed groups alone, with the counts the API gave", () => {
      const rows = toLevelRows(TREE, {
        ...view,
        expanded: new Set(),
        nodes: toGroupNodes(TREE).index,
      });

      expect(rows.map((row) => `${row.kind}:${row.id}`)).toStrictEqual([
        "group:a",
        "group:b",
      ]);
      expect(rows[0]).toMatchObject({ columnCounts: [0, 2], expanded: false });
    });

    it("lists the children of an open group one level deeper, and nothing of one not loaded", () => {
      const groups = [...TREE, group("c", { hasChildren: true })];
      const rows = toLevelRows(groups, {
        ...view,
        expanded: new Set(["a", "c"]),
        nodes: toGroupNodes(groups).index,
      });

      expect(rows.map((row) => [row.id, row.depth])).toStrictEqual([
        ["a", 0],
        ["a-x", 1],
        ["a-y", 1],
        ["b", 0],
        ["c", 0],
      ]);
    });

    it("lists an open leaf's events, and a row to show more when it has pages left", () => {
      const leaf = group("leaf", {
        events: {
          events: [record("e1")],
          groupOrder: [],
          page: ONE_OF_TWO,
        },
      });
      const rows = toLevelRows([leaf], {
        ...view,
        expanded: new Set(["leaf"]),
        nodes: toGroupNodes([leaf]).index,
      });

      expect(rows.map((row) => row.id)).toStrictEqual([
        "leaf",
        "leaf|e1",
        "leaf|more",
      ]);
      expect(rows[2]).toMatchObject({
        kind: "more",
        next: 1,
        remaining: 1,
        shown: 1,
        total: 2,
      });
    });

    it("adds a row to show more groups under an open group with pages left", () => {
      const rows = toLevelRows(TREE, {
        ...view,
        expanded: new Set(["a"]),
        nodes: toGroupNodes(TREE).index,
        pages: new Map([["a", ONE_OF_TWO]]),
      });

      expect(rows.map((row) => row.id)).toContain("a|more");
    });
  });

  describe(toTableQuery, () => {
    const base = {
      columns: [
        { id: "group", kind: "group", label: "Group" },
        { id: "name", kind: "name", label: "Name" },
      ] as const,
      days: ["2026-03-01", "2026-03-31"] as const,
      grouping: [{ field: "year" }],
      isColored: false,
      sort: undefined,
    };

    it("selects every tag when colors are on, and only the tags a column shows when they are off", () => {
      const columns = [...base.columns];

      expect(
        toTableQuery({ ...base, columns, isColored: true }).select,
      ).toStrictEqual({ columns: ["name", "start", "end"] });
      expect(
        toTableQuery({ ...base, columns, isColored: false }).select,
      ).toStrictEqual({ columns: ["name", "start", "end"], tags: [] });
    });

    it("reads the days with the columns' ids as the extras, and the page of the top level", () => {
      expect(
        toTableQuery({
          ...base,
          columns: [...base.columns],
          page: { limit: 50, page: 2 },
        }),
      ).toMatchObject({
        days: ["2026-03-01", "2026-03-31"],
        disabled: false,
        extras: { columns: ["group", "name"] },
        page: 2,
        pageSize: 50,
      });
    });

    it("leaves out a metric sort, and a sort altogether when none is left", () => {
      const sort: QuerySortLevel[] = [
        { direction: "DESC", sortKey: "METRIC" } as unknown as QuerySortLevel,
      ];

      expect(
        toTableQuery({ ...base, columns: [...base.columns], sort }).sort,
      ).toBeUndefined();
    });

    it("is disabled without a grouping", () => {
      expect(
        toTableQuery({ ...base, columns: [...base.columns], grouping: [] })
          .disabled,
      ).toBe(true);
    });
  });
});
