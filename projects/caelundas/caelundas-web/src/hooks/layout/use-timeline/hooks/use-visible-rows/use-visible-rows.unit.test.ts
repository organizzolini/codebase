import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useVisibleRows } from "./use-visible-rows";

describe(useVisibleRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useVisibleRows());

    expect(result.current).toStrictEqual({
      watchVisibleRows: expect.any(Function),
    });
  });
});
