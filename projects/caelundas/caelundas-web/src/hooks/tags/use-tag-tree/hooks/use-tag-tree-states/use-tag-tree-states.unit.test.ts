import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagTreeLeaves } from "../use-tag-tree-leaves/use-tag-tree-leaves";
import { useTagTreeNames } from "../use-tag-tree-names/use-tag-tree-names";
import { useTagTreePicks } from "../use-tag-tree-picks/use-tag-tree-picks";
import { useTagTreeRows } from "../use-tag-tree-rows/use-tag-tree-rows";

import { useTagTreeStates } from "./use-tag-tree-states";

import type { UseTagTreeStatesResult } from "./use-tag-tree-states.types";

function useTagTreeStatesWithDependencies(): UseTagTreeStatesResult {
  const { countSelectedBelow, readFolder, readName } = useTagTreeNames();
  const { numberAt } = useTagTreeRows({
    countSelectedBelow,
    readFolder,
    readName,
  });
  const { coverLeaves, measureTags, setLeavesById } = useTagTreeLeaves({
    numberAt,
  });
  const { fillFromLeaves, leafIdsIn, readPicks } = useTagTreePicks({
    numberAt,
  });

  return useTagTreeStates({
    coverLeaves,
    fillFromLeaves,
    leafIdsIn,
    measureTags,
    numberAt,
    readPicks,
    setLeavesById,
  });
}

describe(useTagTreeStates, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagTreeStatesWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "getTagStates",
      "readAlsoUnder",
      "toggleTag",
    ]);
  });
});
