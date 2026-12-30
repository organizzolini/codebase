import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { useTableColumns } from "./use-table-columns";

describe(useTableColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableColumns());

    expect(result.current).toStrictEqual({
      findColumn: expect.any(Function),
      getColumnWidth: expect.any(Function),
      getTableWidth: expect.any(Function),
      resolveColumns: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    expect(readChangedMembers(() => useTableColumns())).toStrictEqual([]);
  });

  it("finds a base column and nothing for an unknown id", () => {
    const { result } = renderHook(() => useTableColumns());

    expect(result.current.findColumn("name", [])?.kind).toBe("name");
    expect(result.current.findColumn("nowhere", [])).toBeUndefined();
  });
});
