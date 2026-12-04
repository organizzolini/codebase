import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useParentCount } from "../use-parent-count/use-parent-count";
import { useParentRow } from "../use-parent-row/use-parent-row";

import { useRowItems } from "./use-row-items";

import type { UseRowItemsResult } from "./use-row-items.types";

function useRowItemsWithDependencies(): UseRowItemsResult {
  const { toBoxState, toCountBadge, toggleParentBox } = useParentCount();
  const { toParentItems } = useParentRow({
    toBoxState,
    toCountBadge,
    toggleParentBox,
  });

  return useRowItems({ toParentItems });
}

describe(useRowItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRowItemsWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "toRowItems",
    ]);
  });
});
