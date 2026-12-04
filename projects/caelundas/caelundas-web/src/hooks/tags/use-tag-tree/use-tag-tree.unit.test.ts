import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagTree } from "./use-tag-tree";

describe(useTagTree, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagTree());

    expect(result.current).toStrictEqual({
      describeAlsoUnder: expect.any(Function) as unknown,
      findAncestors: expect.any(Function) as unknown,
      getTagStates: expect.any(Function) as unknown,
      readAlsoUnder: expect.any(Function) as unknown,
      readFolder: expect.any(Function) as unknown,
      toggleTag: expect.any(Function) as unknown,
      toTagTreeRows: expect.any(Function) as unknown,
    });
  });
});
