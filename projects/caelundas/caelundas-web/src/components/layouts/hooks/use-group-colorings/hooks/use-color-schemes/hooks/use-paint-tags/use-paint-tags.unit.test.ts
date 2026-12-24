import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePaintTags } from "./use-paint-tags";

describe(usePaintTags, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePaintTags());

    expect(result.current).toStrictEqual({
      paintTags: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => usePaintTags());
    const first = result.current;

    rerender();

    expect(result.current.paintTags).toBe(first.paintTags);
  });
});
