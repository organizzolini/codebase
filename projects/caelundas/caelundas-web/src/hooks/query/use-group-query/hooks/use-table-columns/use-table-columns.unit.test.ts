import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableColumns } from "./use-table-columns";

const FACETS: never[] = [];

describe(useTableColumns, () => {
  it("leads an ungrouped table with the number column", () => {
    const { result } = renderHook(() =>
      useTableColumns({ facets: FACETS, grouping: [] }),
    );

    expect(result.current[0]?.kind).toBe("number");
  });

  it("leads a grouped table with the group column, and keeps the columns across a rerender", () => {
    const grouping = [{ field: "year" }];
    const { rerender, result } = renderHook(() =>
      useTableColumns({ facets: FACETS, grouping }),
    );
    const first = result.current;

    rerender();

    expect(first[0]?.kind).toBe("group");
    expect(result.current).toBe(first);
  });
});
