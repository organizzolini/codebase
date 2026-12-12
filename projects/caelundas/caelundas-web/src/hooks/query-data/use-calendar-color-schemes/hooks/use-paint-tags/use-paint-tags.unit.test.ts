import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { usePaintTags } from "./use-paint-tags";

const paintNode = vi.fn();

describe(usePaintTags, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePaintTags(paintNode));

    expect(result.current).toStrictEqual({
      paintTags: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => usePaintTags(paintNode));
    const first = result.current;

    rerender();

    expect(result.current.paintTags).toBe(first.paintTags);
  });
});
