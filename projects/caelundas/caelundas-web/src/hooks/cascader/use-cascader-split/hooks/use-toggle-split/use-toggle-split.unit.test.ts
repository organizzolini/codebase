import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useToggleSplit } from "./use-toggle-split";

describe(useToggleSplit, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useToggleSplit());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "countPicked",
      "isSplitFull",
      "toggleSplit",
    ]);
  });
});
