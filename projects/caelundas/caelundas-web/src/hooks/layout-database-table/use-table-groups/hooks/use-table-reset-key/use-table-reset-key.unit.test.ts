import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableResetKey } from "./use-table-reset-key";

describe(useTableResetKey, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableResetKey());

    expect(result.current).toStrictEqual({ toResetKey: expect.any(Function) });
  });

  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => useTableResetKey());
    const first = result.current.toResetKey;

    rerender();

    expect(result.current.toResetKey).toBe(first);
  });
});
