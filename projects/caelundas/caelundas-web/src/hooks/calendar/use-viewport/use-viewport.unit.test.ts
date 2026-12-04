import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useViewport } from "./use-viewport";

describe(useViewport, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useViewport());

    expect(result.current).toStrictEqual({
      isWideViewport: expect.any(Function) as unknown,
      subscribeToViewport: expect.any(Function) as unknown,
    });
  });
});
