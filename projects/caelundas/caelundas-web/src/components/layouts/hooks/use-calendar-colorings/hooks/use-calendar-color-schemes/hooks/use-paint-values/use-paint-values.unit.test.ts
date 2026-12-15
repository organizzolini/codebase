import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePaintValues } from "./use-paint-values";

describe(usePaintValues, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePaintValues());

    expect(result.current).toStrictEqual({
      paintValues: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => usePaintValues());
    const first = result.current;

    rerender();

    expect(result.current.paintValues).toBe(first.paintValues);
  });
});
