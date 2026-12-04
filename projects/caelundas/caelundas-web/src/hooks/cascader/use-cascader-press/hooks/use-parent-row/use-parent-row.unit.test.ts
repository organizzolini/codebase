import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useParentCount } from "../use-parent-count/use-parent-count";

import { useParentRow } from "./use-parent-row";

import type { UseParentRowResult } from "./use-parent-row.types";

function useParentRowWithDependencies(): UseParentRowResult {
  const { toBoxState, toCountBadge, toggleParentBox } = useParentCount();

  return useParentRow({ toBoxState, toCountBadge, toggleParentBox });
}

describe(useParentRow, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useParentRowWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "toParentItems",
    ]);
  });
});
