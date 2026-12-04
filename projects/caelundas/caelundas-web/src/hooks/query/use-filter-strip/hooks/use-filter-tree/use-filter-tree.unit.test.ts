import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFilterTree } from "./use-filter-tree";

describe(useFilterTree, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterTree());

    expect(Object.keys(result.current)).not.toHaveLength(0);
  });
});
