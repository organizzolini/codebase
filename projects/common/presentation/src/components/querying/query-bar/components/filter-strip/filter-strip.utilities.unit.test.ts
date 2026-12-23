import { describe, expect, it } from "vitest";

import { CATALOG } from "../../query-bar.fixtures";

import { toPickedRules, toPickedValues } from "./filter-strip.utilities";

import type { QueryFilterRule } from "../../query-bar.types";

const EVEN = {
  field: "parity",
  operator: "IS",
  values: ["even"],
} as const;

const RANGE = {
  field: "digits",
  operator: "BETWEEN",
  values: ["4", ""],
} as const;

const RULES: readonly QueryFilterRule[] = [
  { ...EVEN, negated: true },
  { ...EVEN, values: ["odd"] },
  EVEN,
  RANGE,
];

describe("filter strip utilities", () => {
  describe(toPickedValues, () => {
    it("ticks each field and each group's first any rule", () => {
      expect(toPickedValues(RULES, new Set())).toStrictEqual([
        "parity/odd",
        "range:digits",
      ]);
    });
  });

  describe(toPickedRules, () => {
    it("toggles a filter in the group's first any rule, dropping it empty", () => {
      expect(
        toPickedRules(RULES, "parity/odd", CATALOG.attributes),
      ).toStrictEqual([RULES[0], RULES[2], RULES[3]]);
    });

    it("starts a rule for a group without an any rule, or a field", () => {
      expect(toPickedRules([], "parity/odd", CATALOG.attributes)).toStrictEqual(
        [RULES[1]],
      );
      expect(
        toPickedRules([], "range:digits", CATALOG.attributes),
      ).toStrictEqual([{ ...RANGE, values: ["", ""] }]);
    });

    it("toggles a text rule, leaving the options picked of its attribute", () => {
      const contains: QueryFilterRule = {
        field: "parity",
        operator: "CONTAINS",
        values: [],
      };
      const added = toPickedRules(RULES, "text:parity", CATALOG.attributes);

      expect(added).toStrictEqual([...RULES, contains]);
      expect(toPickedValues(added, new Set(added.slice(-1)))).toContain(
        "text:parity",
      );
      expect(
        toPickedRules(added, "text:parity", CATALOG.attributes),
      ).toStrictEqual(RULES);
    });

    it("removes a ticked field's rules", () => {
      expect(
        toPickedRules(RULES, "range:digits", CATALOG.attributes),
      ).toStrictEqual(RULES.slice(0, 3));
    });
  });
});
