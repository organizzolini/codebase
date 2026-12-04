import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRuleEdits } from "./use-rule-edits";

describe(useRuleEdits, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRuleEdits());

    expect(result.current).toStrictEqual({
      isRemoved: expect.any(Function) as unknown,
      nextValue: expect.any(Function) as unknown,
      replaceRule: expect.any(Function) as unknown,
    });
  });
});
