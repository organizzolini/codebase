import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSplitButton } from "./use-split-button";

describe(useSplitButton, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSplitButton());

    expect(result.current).toStrictEqual({
      keepPress: expect.any(Function) as unknown,
      swallowPress: expect.any(Function) as unknown,
      toSplitLabel: expect.any(Function) as unknown,
      toSplitPressed: expect.any(Function) as unknown,
    });
  });
});
