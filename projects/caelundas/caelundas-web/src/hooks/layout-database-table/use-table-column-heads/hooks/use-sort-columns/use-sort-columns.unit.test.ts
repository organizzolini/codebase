import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSortColumns } from "./use-sort-columns";

import type { TableColumn } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";

const NAME: TableColumn = {
  id: "name",
  kind: "name",
  label: "Name",
};

describe(useSortColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortColumns());

    expect(result.current).toStrictEqual({
      clearColumnSort: expect.any(Function),
      createSortActions: expect.any(Function),
      getColumnSort: expect.any(Function),
      isSameTarget: expect.any(Function),
      setColumnSort: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useSortColumns());
    const first = result.current;

    rerender();

    expect(result.current.createSortActions).toBe(first.createSortActions);
    expect(result.current.setColumnSort).toBe(first.setColumnSort);
  });

  it("sorts a column first and clears it again", () => {
    const { result } = renderHook(() => useSortColumns());
    const sorted = result.current.setColumnSort([], NAME, "DESC");

    expect(sorted).toStrictEqual([{ sortDirection: "DESC", sortKey: "NAME" }]);
    expect(result.current.clearColumnSort(sorted, NAME)).toBeUndefined();
  });

  it("names a target the same only for its key and tag", () => {
    const { result } = renderHook(() => useSortColumns());

    expect(
      result.current.isSameTarget({ sortKey: "NAME" }, { sortKey: "NAME" }),
    ).toBe(true);
    expect(
      result.current.isSameTarget({ sortKey: "NAME" }, { sortKey: "START" }),
    ).toBe(false);
  });

  it("gives a sort action that writes through onSortChange", () => {
    const { result } = renderHook(() => useSortColumns());
    const onSortChange = vi.fn();
    const actions = result.current.createSortActions(NAME, {
      ids: [],
      onSortChange,
      sort: [],
    });

    actions.onSort?.("ASC");

    expect(onSortChange).toHaveBeenCalledWith([
      { sortDirection: "ASC", sortKey: "NAME" },
    ]);
  });
});
