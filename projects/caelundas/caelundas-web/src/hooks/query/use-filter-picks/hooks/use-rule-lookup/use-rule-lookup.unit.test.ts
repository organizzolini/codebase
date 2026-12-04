import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRuleLookup } from "./use-rule-lookup";

describe(useRuleLookup, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRuleLookup());

    expect(result.current).toStrictEqual({
      createRuleId: expect.any(Function) as unknown,
      findRule: expect.any(Function) as unknown,
      findTarget: expect.any(Function) as unknown,
      toTexts: expect.any(Function) as unknown,
    });
  });
});
