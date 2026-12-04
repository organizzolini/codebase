import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCascaderCover } from "../use-cascader-cover/use-cascader-cover";
import { useCascaderOrder } from "../use-cascader-order/use-cascader-order";

import { useCascaderAncestors } from "./use-cascader-ancestors";

import type { UseCascaderAncestorsResult } from "./use-cascader-ancestors.types";

function useCascaderAncestorsWithDependencies(): UseCascaderAncestorsResult {
  const { listPostOrder } = useCascaderOrder();
  const { coverOf } = useCascaderCover();

  return useCascaderAncestors({ coverOf, listPostOrder });
}

describe(useCascaderAncestors, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCascaderAncestorsWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "findAncestorValues",
      "findCascaderItem",
      "findFullBranches",
    ]);
  });
});
