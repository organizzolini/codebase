import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFilterPicks } from "./use-filter-picks";

describe(useFilterPicks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterPicks());

    expect(result.current).toStrictEqual({
      isPickOn: expect.any(Function) as unknown,
      togglePick: expect.any(Function) as unknown,
    });
  });
});
