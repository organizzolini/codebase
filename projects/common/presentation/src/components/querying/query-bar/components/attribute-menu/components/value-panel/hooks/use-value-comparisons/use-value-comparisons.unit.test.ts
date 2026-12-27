import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useAttributeIndex } from "../../../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { useValueComparisons } from "./use-value-comparisons";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../query-bar.types";
import type { AttributeComparison } from "../../../../attribute-menu.types";

const { findTypedRule, listComparisons, toEnds, toWrittenQuery } = renderHook(
  () => useValueComparisons(),
).result.current;

// 🔐 Private Constants

const EMPTY: QueryState = { display: [], layout: "table" };

const RULE: QueryFilterRule = {
  field: "size",
  negated: true,
  operator: "IS",
  values: ["a"],
};

describe(listComparisons, () => {
  it("offers only what is listed, with the negative a rule already makes", () => {
    const attribute = {
      isDisabled: false,
      isFilteringRequired: false,
      name: "Size",
      note: "",
      operators: ["MATCHES", "IS"],
      slug: "size",
      valueType: "TEXT" as const,
    };

    expect(
      listComparisons(attribute, RULE).comparisons.map(({ label }) => label),
    ).toStrictEqual(["matches", "is", "is not"]);
    expect(
      listComparisons(
        { ...attribute, operators: ["AT_LEAST", "BETWEEN"], valueType: "DATE" },
        undefined,
      ).comparisons.map(({ value }) => value),
    ).toStrictEqual(["BETWEEN", "not:BETWEEN"]);
  });

  it("leaves any value in place when nothing replaces it", () => {
    const rule: QueryFilterRule = {
      field: "size",
      operator: "ANY",
      values: [],
    };
    const query = { ...EMPTY, filtering: { rules: [rule] } };

    expect(
      toWrittenQuery(query, { isRequired: false, next: undefined, rule }),
    ).toBe(query);
  });

  it("writes no rule when there is no rule to write or remove", () => {
    expect(
      toWrittenQuery(EMPTY, {
        isRequired: true,
        next: undefined,
        rule: undefined,
      }),
    ).toBe(EMPTY);
  });

  it("puts an upper bound at a range's far end, and takes it from there", () => {
    const comparison = (
      operator: "AT_MOST" | "BETWEEN",
    ): AttributeComparison => ({
      condition: { operator },
      isRanged: operator === "BETWEEN",
      label: operator,
      value: operator,
    });
    const rule = { field: "size", operator: "AT_MOST", values: ["5"] } as const;

    expect(toEnds(["3", "9"], comparison("AT_MOST"), undefined)).toStrictEqual([
      "9",
    ]);
    expect(
      toEnds(["5"], comparison("BETWEEN"), { ...rule, values: ["5"] }),
    ).toStrictEqual(["", "5"]);
  });

  describe("findTypedRule", () => {
    it("finds the rule of an attribute's own place", () => {
      const { indexAttributes } = renderHook(() => useAttributeIndex()).result
        .current;
      // A rule of a typed attribute, not of picked values.
      const index = { ...indexAttributes([]), inputs: new Set(["size"]) };
      const query = { ...EMPTY, filtering: { rules: [RULE] } };
      const place = { either: undefined, slug: "size" };

      expect(findTypedRule(index, query, place)).toBe(RULE);
      expect(
        findTypedRule(index, query, { ...place, either: "a" }),
      ).toBeUndefined();
    });
  });
});
