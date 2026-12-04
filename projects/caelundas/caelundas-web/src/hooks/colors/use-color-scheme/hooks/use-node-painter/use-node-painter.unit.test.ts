import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNodePainter } from "./use-node-painter";

describe(useNodePainter, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNodePainter());

    expect(result.current).toStrictEqual({
      paintNode: expect.any(Function) as unknown,
    });
  });
});
