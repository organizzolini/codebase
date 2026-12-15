import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePageReaders } from "./use-page-readers";

describe(usePageReaders, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePageReaders());

    expect(result.current).toStrictEqual({
      pickEmptiness: expect.any(Function),
      readFollowingPages: expect.any(Function),
      toError: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => usePageReaders());
    const first = result.current;

    rerender();

    expect(result.current.pickEmptiness).toBe(first.pickEmptiness);
    expect(result.current.readFollowingPages).toBe(first.readFollowingPages);
    expect(result.current.toError).toBe(first.toError);
  });
});
