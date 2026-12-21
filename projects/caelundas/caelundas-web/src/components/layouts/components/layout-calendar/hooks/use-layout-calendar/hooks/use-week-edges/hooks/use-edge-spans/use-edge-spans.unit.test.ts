import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEdgeSpans } from "./use-edge-spans";

describe(useEdgeSpans, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEdgeSpans());

    expect(result.current).toStrictEqual({
      getEndEdge: expect.any(Function),
      getMillisecondOfDay: expect.any(Function),
      getStartEdge: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useEdgeSpans());
    const first = result.current;

    rerender();

    expect(result.current.getMillisecondOfDay).toBe(first.getMillisecondOfDay);
    expect(result.current.getStartEdge).toBe(first.getStartEdge);
    expect(result.current.getEndEdge).toBe(first.getEndEdge);
  });
});
