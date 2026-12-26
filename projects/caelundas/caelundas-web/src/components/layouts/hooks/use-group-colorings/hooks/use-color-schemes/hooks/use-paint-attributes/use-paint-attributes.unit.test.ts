import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePaintAttributes } from "./use-paint-attributes";

describe(usePaintAttributes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePaintAttributes());

    expect(result.current).toStrictEqual({
      paintAttributes: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => usePaintAttributes());
    const first = result.current;

    rerender();

    expect(result.current.paintAttributes).toBe(first.paintAttributes);
  });
});
