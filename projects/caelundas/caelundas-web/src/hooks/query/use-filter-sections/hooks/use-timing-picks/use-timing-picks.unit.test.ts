import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTimingPicks } from "./use-timing-picks";

describe(useTimingPicks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTimingPicks());

    expect(result.current).toStrictEqual({
      listTimingPicks: expect.any(Function) as unknown,
    });
  });
});
