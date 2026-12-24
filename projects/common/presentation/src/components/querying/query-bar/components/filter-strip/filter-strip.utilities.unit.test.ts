import { describe, expect, it } from "vitest";

import {
  toChangedRules,
  toFilterLimit,
  toPickedValues,
} from "./filter-strip.utilities";

import type { QueryFilterRule } from "../../query-bar.types";

const RULES: readonly QueryFilterRule[] = [
  { filters: ["even"], group: "parity", operator: "none" },
  { filters: ["odd"], group: "parity", operator: "any" },
  { filters: ["even"], group: "parity", operator: "any" },
  { field: "digits", start: 4 },
];

describe("filter strip utilities", () => {
  describe(toPickedValues, () => {
    it("ticks each field and each group's first any rule", () => {
      expect(toPickedValues(RULES)).toStrictEqual([
        "parity/odd",
        "range:digits",
      ]);
    });
  });

  describe(toChangedRules, () => {
    it("toggles a filter in the group's first any rule, dropping it empty", () => {
      expect(toChangedRules(RULES, ["parity/odd"])).toStrictEqual([
        RULES[0],
        RULES[2],
        RULES[3],
      ]);
    });

    it("starts a rule for a group without an any rule, or a field", () => {
      expect(toChangedRules([], ["parity/odd"])).toStrictEqual([RULES[1]]);
      expect(toChangedRules([], ["range:digits"])).toStrictEqual([
        { field: "digits" },
      ]);
    });

    it("starts a comparison for a field with operators", () => {
      const fields = [
        {
          name: "Digits",
          numeric: true,
          operators: ["gte", "eq"] as const,
          slug: "digits",
        },
      ];

      expect(toChangedRules([], ["range:digits"], fields)).toStrictEqual([
        { field: "digits", operator: "gte", values: [] },
      ]);
    });

    it("removes a ticked field's rules", () => {
      expect(toChangedRules(RULES, ["range:digits"])).toStrictEqual(
        RULES.slice(0, 3),
      );
    });

    it("adds several picks, and clears several", () => {
      const added = ["parity/even", "parity/odd", "range:digits"];
      const rules = toChangedRules([], added);

      expect(rules).toStrictEqual([
        { filters: ["even", "odd"], group: "parity", operator: "any" },
        { field: "digits" },
      ]);
      expect(toChangedRules(rules, added)).toStrictEqual([]);
    });
  });

  describe(toFilterLimit, () => {
    it("weighs every value a change would add together", () => {
      const toLimit = toFilterLimit(4);
      const limit = toLimit((added) => toChangedRules([], added));

      expect(limit?.blocks(["parity/even"])).toBe(false);
      expect(limit?.blocks(["parity/even", "parity/odd"])).toBe(false);
      expect(limit?.blocks(["parity/even", "parity/odd", "parity/two"])).toBe(
        true,
      );
    });
  });
});
