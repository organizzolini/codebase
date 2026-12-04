import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagTreeNames } from "../use-tag-tree-names/use-tag-tree-names";
import { useTagTreeRows } from "../use-tag-tree-rows/use-tag-tree-rows";

import { useTagTreePicks } from "./use-tag-tree-picks";

import type { UseTagTreePicksResult } from "./use-tag-tree-picks.types";

function useTagTreePicksWithDependencies(): UseTagTreePicksResult {
  const { countSelectedBelow, readFolder, readName } = useTagTreeNames();
  const { numberAt } = useTagTreeRows({
    countSelectedBelow,
    readFolder,
    readName,
  });

  return useTagTreePicks({ numberAt });
}

describe(useTagTreePicks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagTreePicksWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "fillFromLeaves",
      "leafIdsIn",
      "readPicks",
    ]);
  });
});
