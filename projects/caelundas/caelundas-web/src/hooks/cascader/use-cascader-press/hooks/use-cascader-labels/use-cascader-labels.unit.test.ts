import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCascaderLabels } from "./use-cascader-labels";

describe(useCascaderLabels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCascaderLabels());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "toRowLabel",
      "toSharedProperties",
    ]);
  });
});
