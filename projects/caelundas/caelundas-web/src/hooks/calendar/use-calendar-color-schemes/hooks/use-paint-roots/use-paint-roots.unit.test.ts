import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePaintRoots } from "./use-paint-roots";

describe(usePaintRoots, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePaintRoots());

    expect(result.current).toStrictEqual({
      paintNode: expect.any(Function),
      paintRoots: expect.any(Function),
    });
  });
});
