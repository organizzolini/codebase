import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePaintTagRoots } from "./use-paint-tag-roots";

describe(usePaintTagRoots, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePaintTagRoots());

    expect(result.current).toStrictEqual({
      paintNode: expect.any(Function),
      paintTagRoots: expect.any(Function),
    });
  });
});
