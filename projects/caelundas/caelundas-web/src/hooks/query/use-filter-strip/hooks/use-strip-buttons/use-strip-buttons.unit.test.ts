import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useStripButtons } from "./use-strip-buttons";

describe(useStripButtons, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStripButtons());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "renderFiltersButton",
      "renderFoldButton",
    ]);
  });
});
