import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagTreeNames } from "../use-tag-tree-names/use-tag-tree-names";
import { useTagTreeRows } from "../use-tag-tree-rows/use-tag-tree-rows";

import { useTagTreeLeaves } from "./use-tag-tree-leaves";

import type { UseTagTreeLeavesResult } from "./use-tag-tree-leaves.types";

function useTagTreeLeavesWithDependencies(): UseTagTreeLeavesResult {
  const { countSelectedBelow, readFolder, readName } = useTagTreeNames();
  const { numberAt } = useTagTreeRows({
    countSelectedBelow,
    readFolder,
    readName,
  });

  return useTagTreeLeaves({ numberAt });
}

describe(useTagTreeLeaves, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagTreeLeavesWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "coverLeaves",
      "measureTags",
      "setLeavesById",
    ]);
  });
});
