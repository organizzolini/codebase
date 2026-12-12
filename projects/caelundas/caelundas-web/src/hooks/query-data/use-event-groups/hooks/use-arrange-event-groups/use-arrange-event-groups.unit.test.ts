import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useArrangeEventGroups } from "./use-arrange-event-groups";

describe(useArrangeEventGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useArrangeEventGroups());

    expect(result.current).toStrictEqual({
      arrangeEventGroups: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useArrangeEventGroups());
    const first = result.current;

    rerender();

    expect(result.current.arrangeEventGroups).toBe(first.arrangeEventGroups);
  });
});
