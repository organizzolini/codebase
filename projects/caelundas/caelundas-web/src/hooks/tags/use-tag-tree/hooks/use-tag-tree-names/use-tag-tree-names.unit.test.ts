import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagTreeNames } from "./use-tag-tree-names";

describe(useTagTreeNames, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagTreeNames());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "countSelectedBelow",
      "readFolder",
      "readName",
    ]);
  });
});
