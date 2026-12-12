import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkeletonWidth } from "./use-skeleton-width";

describe(useSkeletonWidth, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkeletonWidth());

    expect(result.current).toStrictEqual({
      isWideOnServer: expect.anything(),
    });
  });

  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => useSkeletonWidth());
    const first = result.current.isWideOnServer;

    rerender();

    expect(result.current.isWideOnServer).toBe(first);
  });

  it("assumes a wide page where there is no window", () => {
    const { result } = renderHook(() => useSkeletonWidth());

    expect(result.current.isWideOnServer()).toBe(true);
  });
});
