import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { usePaintTagRoots } from "./use-paint-tag-roots";

const paintNode = vi.fn();

describe(usePaintTagRoots, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePaintTagRoots(paintNode));

    expect(result.current).toStrictEqual({
      paintNode: expect.any(Function),
      paintTagRoots: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => usePaintTagRoots(paintNode));
    const first = result.current;

    rerender();

    expect(result.current.paintNode).toBe(first.paintNode);
    expect(result.current.paintTagRoots).toBe(first.paintTagRoots);
  });
});
