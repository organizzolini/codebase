import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryMenuRows } from "./use-query-menu-rows";

import type { CascaderNode } from "@codebase/presentation";

const ITEMS: CascaderNode[] = [
  {
    children: [
      { label: "Ascending", value: "name:asc" },
      { disabled: true, label: "Descending", value: "name:desc" },
    ],
    label: "Name",
    value: "name",
  },
  { description: "Plain order", label: "Default order", value: "default" },
];

const KEEP_ALL = (): boolean => true;

describe(useQueryMenuRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenuRows());

    expect(result.current).toStrictEqual({
      ...result.current,
      listRows: expect.any(Function),
    });
  });

  it("draws a branch's rows only while it is open", () => {
    const { result } = renderHook(() => useQueryMenuRows());
    const closed = result.current.listRows(ITEMS, {
      keep: KEEP_ALL,
      open: [],
      query: "",
    });
    const open = result.current.listRows(ITEMS, {
      keep: KEEP_ALL,
      open: ["name"],
      query: "",
    });

    expect(closed.map((row) => row.node.value)).toStrictEqual([
      "name",
      "default",
    ]);
    expect(open.map((row) => [row.node.value, row.depth])).toStrictEqual([
      ["name", 0],
      ["name:asc", 1],
      ["name:desc", 1],
      ["default", 0],
    ]);
    expect(open[1]?.parent).toBe("name");
    expect(open[0]).toMatchObject({ isBranch: true, isExpanded: true });
  });

  it("lists every kept match flat while searching, by name or note", () => {
    const { result } = renderHook(() => useQueryMenuRows());
    const byName = result.current.listRows(ITEMS, {
      keep: (node) => node.children === undefined,
      open: [],
      query: "asc",
    });
    const byNote = result.current.listRows(ITEMS, {
      keep: KEEP_ALL,
      open: [],
      query: "plain",
    });

    expect(byName.map((row) => [row.node.value, row.depth])).toStrictEqual([
      ["name:asc", 0],
    ]);
    expect(byNote.map((row) => row.node.value)).toStrictEqual(["default"]);
  });

  it("notes a name found beneath two branches with its branch, in the flat search", () => {
    const { result } = renderHook(() => useQueryMenuRows());
    const items: CascaderNode[] = [
      {
        children: [{ description: "Seven days.", label: "Week", value: "a" }],
        label: "Calendar",
        value: "calendar",
      },
      {
        children: [{ label: "Week", value: "b" }],
        label: "Timeline",
        value: "timeline",
      },
      { label: "Month", value: "month" },
    ];
    const rows = result.current.listRows(items, {
      keep: (node) => node.children === undefined,
      open: [],
      query: "w",
    });

    expect(rows.map((row) => row.node.description)).toStrictEqual([
      "Calendar: Seven days.",
      "Timeline",
    ]);
  });

  it("moves the highlight a row at a time, skipping disabled rows and stopping at the ends", () => {
    const { result } = renderHook(() => useQueryMenuRows());
    const rows = result.current.listRows(ITEMS, {
      keep: KEEP_ALL,
      open: ["name"],
      query: "",
    });

    expect(result.current.findNextRow(rows, undefined, 1)).toBe("name");
    expect(result.current.findNextRow(rows, undefined, -1)).toBe("default");
    expect(result.current.findNextRow(rows, "name:asc", 1)).toBe("default");
    expect(result.current.findNextRow(rows, "default", 1)).toBe("default");
    expect(result.current.findNextRow(rows, "name", -1)).toBe("name");
  });

  it("opens a closed branch and closes an open one", () => {
    const { result } = renderHook(() => useQueryMenuRows());

    expect(result.current.toggleOpen([], "name")).toStrictEqual(["name"]);
    expect(result.current.toggleOpen(["name", "x"], "name")).toStrictEqual([
      "x",
    ]);
  });
});
