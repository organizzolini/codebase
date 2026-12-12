import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupSettings } from "./use-group-settings";

describe(useGroupSettings, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupSettings());

    expect(result.current).toStrictEqual({
      getRootOrder: expect.any(Function),
      isDefaultGrouping: expect.any(Function),
      isPickingTags: expect.any(Function),
      toGroupSort: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useGroupSettings());
    const first = result.current;

    rerender();

    expect(result.current.getRootOrder).toBe(first.getRootOrder);
    expect(result.current.isDefaultGrouping).toBe(first.isDefaultGrouping);
    expect(result.current.isPickingTags).toBe(first.isPickingTags);
    expect(result.current.toGroupSort).toBe(first.toGroupSort);
  });
});
