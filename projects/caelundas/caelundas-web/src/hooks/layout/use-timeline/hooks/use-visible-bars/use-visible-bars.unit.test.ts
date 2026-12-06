import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useVisibleBars } from "./use-visible-bars";

describe(useVisibleBars, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useVisibleBars({ bars: [], resources: [] }),
    );

    expect(result.current).toStrictEqual({
      setContainer: expect.any(Function),
      shownBars: [],
    });
  });
});
