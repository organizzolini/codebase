import { describe, expect, it } from "vitest";

import { toPickedRules, toPickedValues } from "./filter-strip.utilities";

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

  describe(toPickedRules, () => {
    it("toggles a filter in the group's first any rule, dropping it empty", () => {
      expect(toPickedRules(RULES, "parity/odd")).toStrictEqual([
        RULES[0],
        RULES[2],
        RULES[3],
      ]);
    });

    it("starts a rule for a group without an any rule, or a field", () => {
      expect(toPickedRules([], "parity/odd")).toStrictEqual([RULES[1]]);
      expect(toPickedRules([], "range:digits")).toStrictEqual([
        { field: "digits" },
      ]);
    });

    it("removes a ticked field's rules", () => {
      expect(toPickedRules(RULES, "range:digits")).toStrictEqual(
        RULES.slice(0, 3),
      );
    });
  });
});
