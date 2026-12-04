import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRowPick } from "./use-row-pick";

describe(useRowPick, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRowPick());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "findCommonPath",
      "pickShortestRows",
      "splitRows",
    ]);
  });
});
