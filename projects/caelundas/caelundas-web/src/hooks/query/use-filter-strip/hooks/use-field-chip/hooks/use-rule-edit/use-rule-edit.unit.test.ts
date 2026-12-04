import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRuleEdit } from "./use-rule-edit";

describe(useRuleEdit, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRuleEdit());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "moveRuleField",
    ]);
  });
});
