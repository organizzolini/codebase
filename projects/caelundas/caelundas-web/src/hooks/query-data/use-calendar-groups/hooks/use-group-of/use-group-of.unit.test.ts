import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupOf } from "./use-group-of";

describe(useGroupOf, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupOf());

    expect(result.current).toStrictEqual({
      createGroupOf: expect.any(Function),
      findDeepestKey: expect.any(Function),
      getPrimaryKey: expect.any(Function),
      getRootPlace: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useGroupOf());
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });
});
