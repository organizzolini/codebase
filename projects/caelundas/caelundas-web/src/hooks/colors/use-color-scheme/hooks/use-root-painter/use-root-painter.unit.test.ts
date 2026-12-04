import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRootPainter } from "./use-root-painter";

describe(useRootPainter, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRootPainter());

    expect(result.current).toStrictEqual({
      paintRoots: expect.any(Function) as unknown,
    });
  });
});
