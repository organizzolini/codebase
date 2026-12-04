import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRuns } from "./use-runs";

describe(useRuns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRuns());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "collectRuns",
    ]);
  });
});
