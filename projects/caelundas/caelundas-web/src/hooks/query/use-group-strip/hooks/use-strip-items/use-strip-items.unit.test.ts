import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useStripItems } from "./use-strip-items";

describe(useStripItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStripItems());

    expect(Object.keys(result.current)).not.toHaveLength(0);
  });
});
