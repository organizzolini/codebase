import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutDatabaseCards } from "./use-layout-database-cards";

import type { TableRowModel } from "../../../layout-database-table/layout-database-table.types";
import type { DatabaseListNode } from "./use-layout-database-cards.types";
import type { DateRangeNavigation } from "@codebase/presentation";

/** A group's row, open at a depth. */
function group(id: string, depth: number): TableRowModel {
  return {
    columnCounts: [],
    depth,
    expanded: true,
    id,
    kind: "group",
    node: {
      children: [],
      count: 1,
      events: [],
      id,
      key: id,
      label: id,
      level: depth,
    },
  };
}

/** The ids of nodes, each with those nested in it. */
function outline(nodes: readonly DatabaseListNode[]): unknown[] {
  return nodes.map(({ children, row }) => [row.id, outline(children)]);
}

/** A group's contents, still loading at a depth. */
function placeholder(id: string, depth: number): TableRowModel {
  return { contents: "events", depth, id, kind: "placeholder" };
}

const OPTIONS = {
  anchor: new Date("2026-03-01T00:00:00.000Z"),
  onNavigationChange: vi.fn<(navigation: DateRangeNavigation) => void>(),
  timeZone: "UTC",
};

describe(useLayoutDatabaseCards, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutDatabaseCards(OPTIONS, []));

    expect(result.current).toStrictEqual({ nodeColors: undefined, nodes: [] });
  });

  it("nests each row in the group above it", () => {
    const rows = [
      group("a", 0),
      group("a1", 1),
      placeholder("a1x", 2),
      group("a2", 1),
      group("b", 0),
      placeholder("bx", 1),
    ];
    const { result } = renderHook(() => useLayoutDatabaseCards(OPTIONS, rows));

    expect(outline(result.current.nodes)).toStrictEqual([
      [
        "a",
        [
          ["a1", [["a1x", []]]],
          ["a2", []],
        ],
      ],
      ["b", [["bx", []]]],
    ]);
  });

  it("colors its groups only when given colors", () => {
    const rows = [group("a", 0)];
    const groupColors = new Map([["a", "oklch(0.7 0.1 20)"]]);
    const plain = renderHook(() => useLayoutDatabaseCards(OPTIONS, rows));
    const colored = renderHook(() =>
      useLayoutDatabaseCards({ ...OPTIONS, groupColors }, rows),
    );

    expect(plain.result.current.nodeColors).toBeUndefined();
    expect(colored.result.current.nodeColors?.get("a")).toBe(
      "oklch(0.7 0.1 20)",
    );
  });

  it("tells the toolbar the days it lists", () => {
    renderHook(() =>
      useLayoutDatabaseCards({ ...OPTIONS, lastDay: "2026-03-09" }, []),
    );

    expect(OPTIONS.onNavigationChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "2026-03-01 – 2026-03-09" }),
    );
  });
});
