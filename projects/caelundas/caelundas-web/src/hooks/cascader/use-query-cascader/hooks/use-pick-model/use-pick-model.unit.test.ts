import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCascaderAncestors } from "../use-cascader-ancestors/use-cascader-ancestors";
import { useCascaderCover } from "../use-cascader-cover/use-cascader-cover";
import { useCascaderHidden } from "../use-cascader-hidden/use-cascader-hidden";
import { useCascaderOrder } from "../use-cascader-order/use-cascader-order";

import { usePickModel } from "./use-pick-model";

import type { UsePickModelResult } from "./use-pick-model.types";

function usePickModelWithDependencies(): UsePickModelResult {
  const { listPostOrder, toExpansion } = useCascaderOrder();
  const { coverOf } = useCascaderCover();
  const { findFullBranches } = useCascaderAncestors({ coverOf, listPostOrder });
  const { settleFullBranches } = useCascaderHidden({
    listPostOrder,
    toExpansion,
  });

  return usePickModel({ findFullBranches, listPostOrder, settleFullBranches });
}

describe(usePickModel, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickModelWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "createPickModel",
    ]);
  });
});
