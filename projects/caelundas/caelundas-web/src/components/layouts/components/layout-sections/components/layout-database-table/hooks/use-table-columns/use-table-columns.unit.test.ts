import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableColumns } from "./use-table-columns";

const VALUED_ATTRIBUTES: never[] = [];

describe(useTableColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useTableColumns({
        grouping: { facets: [] },
        valuedAttributes: VALUED_ATTRIBUTES,
      }),
    );

    expect(result.current).toStrictEqual({
      columns: expect.arrayContaining([
        expect.objectContaining({ kind: "number" }),
      ]),
    });
  });

  it("leads an ungrouped table with the number column", () => {
    const { result } = renderHook(() =>
      useTableColumns({
        grouping: { facets: [] },
        valuedAttributes: VALUED_ATTRIBUTES,
      }),
    );

    expect(result.current.columns[0]?.kind).toBe("number");
  });

  it("leads a grouped table with the group column, and keeps the columns across a rerender", () => {
    const grouping = { facets: ["year"] };
    const { rerender, result } = renderHook(() =>
      useTableColumns({ grouping, valuedAttributes: VALUED_ATTRIBUTES }),
    );
    const first = result.current.columns;

    rerender();

    expect(first[0]?.kind).toBe("group");
    expect(result.current.columns).toBe(first);
  });

  it("picks the columns the link names after the first", () => {
    const { result } = renderHook(() =>
      useTableColumns({
        columns: ["name", "end"],
        grouping: { facets: [] },
        valuedAttributes: VALUED_ATTRIBUTES,
      }),
    );

    expect(result.current.columns.map((column) => column.id)).toStrictEqual([
      "number",
      "name",
      "end",
    ]);
  });
});
