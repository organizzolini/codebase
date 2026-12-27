import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { lastWritten } from "../../../../../../../../../../../testing/calendar/calendar-event-query";

import { useSortColumns } from "./use-sort-columns";

import type { TableColumn } from "../../../../layout-database-table.types";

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

    expect(result.current).toStrictEqual(first);
  });

  it("sorts a column first and clears it again", () => {
    const { result } = renderHook(() => useSortColumns());
    const sorted = result.current.setColumnSort([], NAME, "DESCENDING");

    expect(sorted).toStrictEqual([{ field: "name", order: "DESCENDING" }]);
    expect(result.current.clearColumnSort(sorted, NAME)).toBeUndefined();
  });

  it("names a target the same only for its field", () => {
    const { result } = renderHook(() => useSortColumns());

    expect(
      result.current.isSameTarget(
        { field: "name", order: "ASCENDING" },
        { field: "name" },
      ),
    ).toBe(true);
    expect(
      result.current.isSameTarget(
        { field: "name", order: "ASCENDING" },
        { field: "start" },
      ),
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

    actions.onSort?.("ASCENDING");

    expect(lastWritten(onSortChange, [])).toStrictEqual([
      "name",
      [{ field: "name", order: "ASCENDING" }],
    ]);
  });
});
