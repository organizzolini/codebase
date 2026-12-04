import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCascaderOrder } from "./use-cascader-order";

describe(useCascaderOrder, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCascaderOrder());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "listPostOrder",
      "toExpansion",
      "toRadioItems",
      "toRows",
    ]);
  });
});
