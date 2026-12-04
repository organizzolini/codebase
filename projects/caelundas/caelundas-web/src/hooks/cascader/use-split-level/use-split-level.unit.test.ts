import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSplitLevel } from "./use-split-level";

describe(useSplitLevel, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSplitLevel());

    expect(result.current).toStrictEqual({
      toCountText: expect.any(Function) as unknown,
      toSplitLevel: expect.any(Function) as unknown,
    });
  });
});
