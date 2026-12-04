import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useParentCount } from "./use-parent-count";

describe(useParentCount, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useParentCount());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "toBoxState",
      "toCountBadge",
      "toggleParentBox",
    ]);
  });
});
