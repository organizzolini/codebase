import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickedColumns } from "./use-picked-columns";

describe(usePickedColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickedColumns([], [], false));

    expect(result.current).toStrictEqual({
      columns: expect.any(Array) as unknown,
      fields: expect.any(Array) as unknown,
      tableStyle: { width: expect.any(String) as unknown },
    });
  });

  it("leads with the number column, or the group column when grouped", () => {
    const flat = renderHook(() => usePickedColumns([], [], false));
    const grouped = renderHook(() => usePickedColumns([], [], true));

    expect(flat.result.current.columns[0]?.id).not.toBe(
      grouped.result.current.columns[0]?.id,
    );
  });
});
