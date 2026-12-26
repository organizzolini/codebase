import { describe, expect, it } from "vitest";

import { toFlatRows, toLevelRows } from "./use-table-rows.utilities";

import type {
  CalendarEventRecord,
  LoadedGroup,
  PageData,
} from "../../../../../../../calendar-frame/events-api.types";

const ONE_OF_TWO: PageData = { count: 2, page: 1, size: 1, total: 2 };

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
    attributes: [],
    color: null,
    durationMinutes: 0,
    end: at,
    id,
    name: id,
    note: "",
    start: at,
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
  describe(toFlatRows, () => {
    it("lists the events at the top, in order, numbered from 1", () => {
      const rows = toFlatRows([record("e1"), record("e2")]);

      expect(rows.map((row) => [row.kind, row.depth, row.id])).toStrictEqual([
        ["event", 0, "e1"],
        ["event", 0, "e2"],
      ]);
      expect(
        rows.map((row) => row.kind === "event" && row.position),
      ).toStrictEqual([1, 2]);
    });

    it("numbers the events from where the page starts", () => {
      const rows = toFlatRows([record("e1"), record("e2")], 101);

      expect(
        rows.map((row) => row.kind === "event" && row.position),
      ).toStrictEqual([101, 102]);
    });
  });

  describe(toLevelRows, () => {
    const view = {
      colorEvents: (events: readonly CalendarEventRecord[]) => [...events],
      failed: new Set<string>(),
      pages: new Map<string, PageData>(),
    };

    it("lists closed groups alone, with the counts the API gave", () => {
      const rows = toLevelRows(TREE, {
        ...view,
        expanded: new Set(),
      });

      expect(rows.map((row) => `${row.kind}:${row.id}`)).toStrictEqual([
        "group:a",
        "group:b",
      ]);
      expect(rows[0]).toMatchObject({ columnCounts: [0, 2], expanded: false });
    });

    it("holds the loaded children beneath each group's node, for the colors", () => {
      const rows = toLevelRows(TREE, { ...view, expanded: new Set() });
      const node = rows[0]?.kind === "group" ? rows[0].node : undefined;

      expect(node?.children.map((child) => child.id)).toStrictEqual([
        "a-x",
        "a-y",
      ]);
    });

    it("lists the children of an open group one level deeper, and nothing of one not loaded", () => {
      const groups = [...TREE, group("c", { hasChildren: true })];
      const rows = toLevelRows(groups, {
        ...view,
        expanded: new Set(["a", "c"]),
      });

      expect(rows.map((row) => [row.id, row.depth])).toStrictEqual([
        ["a", 0],
        ["a-x", 1],
        ["a-y", 1],
        ["b", 0],
        ["c", 0],
        ["c|placeholder", 1],
      ]);
    });

    it("lists an open leaf's events, and a row to show more when it has pages left", () => {
      const leaf = group("leaf", {
        events: {
          events: [record("e1")],
          page: ONE_OF_TWO,
        },
      });
      const rows = toLevelRows([leaf], {
        ...view,
        expanded: new Set(["leaf"]),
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

    it("draws one group placeholder row beneath an expanded group whose subgroups are not read", () => {
      const rows = toLevelRows([group("a", { hasChildren: true })], {
        ...view,
        expanded: new Set(["a"]),
      });

      expect(rows.map((row) => row.kind)).toStrictEqual([
        "group",
        "placeholder",
      ]);
      expect(rows[1]).toStrictEqual({
        contents: "groups",
        depth: 1,
        id: "a|placeholder",
        kind: "placeholder",
      });
    });

    it("draws the subgroups and no placeholder once they are read", () => {
      const rows = toLevelRows(
        [
          group("a", {
            children: [group("a-x", { level: 1 })],
            hasChildren: true,
          }),
        ],
        { ...view, expanded: new Set(["a"]) },
      );

      expect(rows.map((row) => row.kind)).toStrictEqual(["group", "group"]);
    });

    it("draws one event placeholder row for an event group's pending events, however many", () => {
      const rows = toLevelRows([group("leaf", { count: 40 })], {
        ...view,
        expanded: new Set(["leaf"]),
      });

      expect(rows.slice(1)).toStrictEqual([
        {
          contents: "events",
          depth: 1,
          id: "leaf|placeholder",
          kind: "placeholder",
        },
      ]);
    });

    it("draws no placeholder for a group that is closed", () => {
      const rows = toLevelRows([group("a", { count: 40, hasChildren: true })], {
        ...view,
        expanded: new Set(),
      });

      expect(rows.map((row) => row.kind)).toStrictEqual(["group"]);
    });

    it("draws no placeholder for a group whose id failed", () => {
      const rows = toLevelRows([group("a", { hasChildren: true })], {
        ...view,
        expanded: new Set(["a"]),
        failed: new Set(["a"]),
      });

      expect(rows.map((row) => row.kind)).toStrictEqual(["group"]);
    });

    it("adds a row to show more groups under an open group with pages left", () => {
      const rows = toLevelRows(TREE, {
        ...view,
        expanded: new Set(["a"]),
        pages: new Map([["a", ONE_OF_TWO]]),
      });

      expect(rows.map((row) => row.id)).toContain("a|more");
    });
  });
});
