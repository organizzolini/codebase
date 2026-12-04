import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useViewNodes } from "./use-view-nodes";

describe(useViewNodes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useViewNodes());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "findRoot",
      "resolveReferenceNode",
    ]);
  });
});
