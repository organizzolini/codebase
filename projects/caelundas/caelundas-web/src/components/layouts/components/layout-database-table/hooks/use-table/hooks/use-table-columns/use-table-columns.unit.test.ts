import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableColumns } from "./use-table-columns";

describe(useTableColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableColumns());

    expect(result.current).toStrictEqual({
      findColumn: expect.any(Function),
      getColumnWidth: expect.any(Function),
      getListLimit: expect.any(Function),
      getTableWidth: expect.any(Function),
      resolveColumns: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useTableColumns());
    const first = result.current;

    rerender();

    expect(result.current).toStrictEqual(first);
    expect(result.current.resolveColumns).toBe(first.resolveColumns);
    expect(result.current.getListLimit).toBe(first.getListLimit);
  });

  it("finds a base column and nothing for an unknown id", () => {
    const { result } = renderHook(() => useTableColumns());

    expect(result.current.findColumn("name", [])?.kind).toBe("name");
    expect(result.current.findColumn("nowhere", [])).toBeUndefined();
  });

  it("shows a flat list whole and a group's loaded pages", () => {
    const { result } = renderHook(() => useTableColumns());
    const { getListLimit } = result.current;

    expect(getListLimit("flat", 500, new Map())).toBe(500);
    expect(getListLimit("group", 3, new Map([["group", 400]]))).toBe(400);
  });
});
