import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTable } from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table";

import { useSelectParts } from "./use-select-parts";

import type { UseTableResult } from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.types";

describe(useSelectParts, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSelectParts({ table: useTable() }));

    expect(result.current).toStrictEqual({
      isOfferedRow: expect.anything(),
      moveListItem: expect.anything(),
      resolveColumns: expect.anything(),
    });
  });

  it("resolves columns through the table it receives", () => {
    const resolveColumns = vi.fn<UseTableResult["resolveColumns"]>();
    const { result } = renderHook(() =>
      useSelectParts({ table: { ...useTable(), resolveColumns } }),
    );

    expect(result.current.resolveColumns).toBe(resolveColumns);
  });
});
