import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableColumns } from "./use-table-columns";

const FACETS: never[] = [];

describe(useTableColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useTableColumns({ facets: FACETS, grouping: { levels: [] } }),
    );

    expect(result.current).toStrictEqual({
      columns: expect.arrayContaining([
        expect.objectContaining({ kind: "number" }),
      ]),
    });
  });

  it("leads an ungrouped table with the number column", () => {
    const { result } = renderHook(() =>
      useTableColumns({ facets: FACETS, grouping: { levels: [] } }),
    );

    expect(result.current.columns[0]?.kind).toBe("number");
  });

  it("leads a grouped table with the group column, and keeps the columns across a rerender", () => {
    const grouping = { levels: ["year"] };
    const { rerender, result } = renderHook(() =>
      useTableColumns({ facets: FACETS, grouping }),
    );
    const first = result.current.columns;

    rerender();

    expect(first[0]?.kind).toBe("group");
    expect(result.current.columns).toBe(first);
  });
});
