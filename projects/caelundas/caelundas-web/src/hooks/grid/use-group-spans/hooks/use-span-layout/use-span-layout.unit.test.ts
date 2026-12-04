import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSpanLayout } from "./use-span-layout";

describe(useSpanLayout, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSpanLayout());

    expect(result.current).toStrictEqual({
      placeSpans: expect.any(Function) as unknown,
    });
  });
});
