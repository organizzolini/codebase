import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useUngroupedRows } from "./use-ungrouped-rows";

describe(useUngroupedRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useUngroupedRows());

    expect(result.current).toStrictEqual({
      toUngroupedRows: expect.any(Function),
    });
  });
});
