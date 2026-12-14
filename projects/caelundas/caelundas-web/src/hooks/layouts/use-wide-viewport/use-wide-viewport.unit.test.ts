import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useWideViewport } from "./use-wide-viewport";

describe(useWideViewport, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useWideViewport());

    expect(result.current).toStrictEqual({
      isWideViewport: expect.anything(),
      subscribeToViewport: expect.anything(),
    });
  });
});
