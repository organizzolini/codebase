import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupOrdering } from "./use-group-ordering";

describe(useGroupOrdering, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupOrdering());

    expect(result.current).toStrictEqual({
      orderByAggregates: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useGroupOrdering());
    const first = result.current;

    rerender();

    expect(result.current.orderByAggregates).toBe(first.orderByAggregates);
  });
});
