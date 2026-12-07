import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRowLabel } from "./use-row-label";

describe(useRowLabel, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRowLabel());

    expect(result.current).toStrictEqual({
      createRowCaret: expect.anything(),
      getRowPill: expect.anything(),
    });
  });
});
