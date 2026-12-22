import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useEdgeSpans } from "./use-edge-spans";

const getZonedMidnight = vi.fn<(day: string, timeZone: string) => Date>();

describe(useEdgeSpans, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEdgeSpans(getZonedMidnight));

    expect(result.current).toStrictEqual({
      getEndEdge: expect.any(Function),
      getStartEdge: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() =>
      useEdgeSpans(getZonedMidnight),
    );
    const first = result.current;

    rerender();

    expect(result.current.getStartEdge).toBe(first.getStartEdge);
    expect(result.current.getEndEdge).toBe(first.getEndEdge);
  });
});
