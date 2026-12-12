import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMergeRuns } from "./use-merge-runs";

describe(useMergeRuns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMergeRuns());

    expect(result.current).toStrictEqual({
      mergeRuns: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useMergeRuns());
    const first = result.current;

    rerender();

    expect(result.current.mergeRuns).toBe(first.mergeRuns);
  });
});
