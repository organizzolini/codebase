import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { useSkeletonWidth } from "./use-skeleton-width";

describe(useSkeletonWidth, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkeletonWidth());

    expect(result.current).toStrictEqual({
      isWideOnServer: expect.anything(),
    });
  });

  it("returns the same function across a rerender", () => {
    expect(readChangedMembers(() => useSkeletonWidth())).toStrictEqual([]);
  });

  it("assumes a wide page where there is no window", () => {
    const { result } = renderHook(() => useSkeletonWidth());

    expect(result.current.isWideOnServer()).toBe(true);
  });
});
