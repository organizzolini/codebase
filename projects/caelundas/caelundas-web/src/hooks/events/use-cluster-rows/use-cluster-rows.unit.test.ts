import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useClusterRows } from "./use-cluster-rows";

describe(useClusterRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useClusterRows());

    expect(result.current).toStrictEqual({
      getEventRowKey: expect.any(Function) as unknown,
      getRowHeight: expect.any(Function) as unknown,
    });
  });
});
