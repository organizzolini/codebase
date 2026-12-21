import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCollectRuns } from "./use-collect-runs";

describe(useCollectRuns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCollectRuns({ formatDate: String }));

    expect(result.current).toStrictEqual({
      collectRuns: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() =>
      useCollectRuns({ formatDate: String }),
    );
    const first = result.current;

    rerender();

    expect(result.current.collectRuns).toBe(first.collectRuns);
  });
});
