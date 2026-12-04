import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCascaderCover } from "./use-cascader-cover";

describe(useCascaderCover, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCascaderCover());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "coverOf",
      "findLeftTarget",
    ]);
  });
});
