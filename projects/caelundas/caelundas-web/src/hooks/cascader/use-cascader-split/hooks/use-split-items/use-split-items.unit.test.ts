import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSplitLevel } from "../../../use-split-level/use-split-level";
import { useToggleSplit } from "../use-toggle-split/use-toggle-split";

import { useSplitItems } from "./use-split-items";

import type { UseSplitItemsResult } from "./use-split-items.types";

function useSplitItemsWithDependencies(): UseSplitItemsResult {
  const { toSplitLevel } = useSplitLevel();
  const { countPicked, toggleSplit } = useToggleSplit();

  return useSplitItems({ countPicked, toggleSplit, toSplitLevel });
}

describe(useSplitItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSplitItemsWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "toSplitItems",
      "uniqueLeaves",
    ]);
  });
});
