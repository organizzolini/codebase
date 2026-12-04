import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useParentBox } from "./use-parent-box";

describe(useParentBox, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useParentBox());

    expect(result.current).toStrictEqual({
      keepKey: expect.any(Function) as unknown,
      toBoxClassName: expect.any(Function) as unknown,
      toBoxDisabled: expect.any(Function) as unknown,
      toBoxLabel: expect.any(Function) as unknown,
    });
  });
});
