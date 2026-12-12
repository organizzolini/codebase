import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRuleCount } from "./use-rule-count";

import type { FilterGroup } from "../../../../../../../filter-model/filter-model.types";

const { countRules } = renderHook(() => useRuleCount()).result.current;

describe(useRuleCount, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRuleCount());

    expect(result.current).toStrictEqual({
      countRules: expect.any(Function) as unknown,
    });
  });

  describe(countRules, () => {
    it("counts finished rules, nested ones too", () => {
      const group: FilterGroup = {
        combinator: "and",
        rules: [
          { field: "rows", operator: "eq", value: 1 },
          {
            combinator: "or",
            rules: [
              { field: "columns", operator: "eq", value: 2 },
              { field: "isChain", operator: "is", value: true },
            ],
          },
        ],
      };

      expect(countRules(group)).toBe(3);
    });

    it("counts the ready rule beside one still waiting for its text", () => {
      expect(
        countRules({
          combinator: "and",
          rules: [
            { field: "lattice", operator: "eq", value: " " },
            { field: "columns", operator: "eq", value: 2 },
          ],
        }),
      ).toBe(1);
    });

    it("leaves out a rule still waiting for its text", () => {
      expect(
        countRules({
          combinator: "and",
          rules: [{ field: "lattice", operator: "eq", value: "  " }],
        }),
      ).toBe(0);
    });
  });
});
