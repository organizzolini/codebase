import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useBlockSpans } from "./use-block-spans";

describe(useBlockSpans, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useBlockSpans());

    expect(result.current).toStrictEqual({
      getSpansOf: expect.any(Function),
      getSpanStyle: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useBlockSpans());
    const first = result.current;

    rerender();

    expect(result.current.getSpansOf).toBe(first.getSpansOf);
    expect(result.current.getSpanStyle).toBe(first.getSpanStyle);
  });
});
