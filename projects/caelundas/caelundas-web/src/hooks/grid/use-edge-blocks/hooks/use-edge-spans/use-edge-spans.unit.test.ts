import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEdgeSpans } from "./use-edge-spans";

describe(useEdgeSpans, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEdgeSpans());

    expect(result.current).toStrictEqual({
      createBlock: expect.any(Function) as unknown,
      getEndEdge: expect.any(Function) as unknown,
      getMillisecondOfDay: expect.any(Function) as unknown,
      getStartEdge: expect.any(Function) as unknown,
    });
  });
});
