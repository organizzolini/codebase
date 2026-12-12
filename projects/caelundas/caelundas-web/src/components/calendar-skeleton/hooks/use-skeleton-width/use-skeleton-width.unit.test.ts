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
});
