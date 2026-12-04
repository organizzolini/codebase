import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useViewPicks } from "./use-view-picks";

describe(useViewPicks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useViewPicks());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "resolvePickedTags",
      "resolveReference",
      "resolveRules",
    ]);
  });
});
