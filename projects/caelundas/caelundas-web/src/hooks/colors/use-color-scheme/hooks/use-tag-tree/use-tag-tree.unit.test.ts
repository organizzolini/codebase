import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagTree } from "./use-tag-tree";

describe(useTagTree, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagTree());

    expect(result.current).toStrictEqual({
      buildTagTree: expect.any(Function) as unknown,
      findRootColor: expect.any(Function) as unknown,
      pickTops: expect.any(Function) as unknown,
    });
  });
});
