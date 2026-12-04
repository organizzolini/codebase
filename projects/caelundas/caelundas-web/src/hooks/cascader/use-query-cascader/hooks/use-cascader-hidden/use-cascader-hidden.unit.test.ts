import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCascaderOrder } from "../use-cascader-order/use-cascader-order";

import { useCascaderHidden } from "./use-cascader-hidden";

import type { UseCascaderHiddenResult } from "./use-cascader-hidden.types";

function useCascaderHiddenWithDependencies(): UseCascaderHiddenResult {
  const { listPostOrder, toExpansion } = useCascaderOrder();

  return useCascaderHidden({ listPostOrder, toExpansion });
}

describe(useCascaderHidden, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCascaderHiddenWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "keepHiddenValues",
      "listOpenBranches",
      "resolveExpansion",
      "resolveSelectable",
      "settleFullBranches",
    ]);
  });
});
