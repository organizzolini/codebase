import { describe, expect, it } from "vitest";

import { toGroupRows } from "../../../../../query-menu-nodes/query-menu-nodes.utilities";
import { CATALOG } from "../../../../query-bar.fixtures";

import {
  toChangedRules,
  toFilterLimit,
  toOpener,
  toPickedValues,
} from "./filter-strip.utilities";

import type { QueryFilterRule } from "../../../../query-bar.types";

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

  describe(toChangedRules, () => {
    it("toggles a filter in the group's first any rule, dropping it empty", () => {
      expect(
        toChangedRules(RULES, ["parity/odd"], CATALOG.attributes),
      ).toStrictEqual([RULES[0], RULES[2], RULES[3]]);
    });

    it("starts a rule for a group without an any rule, or a field", () => {
      expect(
        toChangedRules([], ["parity/odd"], CATALOG.attributes),
      ).toStrictEqual([RULES[1]]);
      expect(
        toChangedRules([], ["range:digits"], CATALOG.attributes),
      ).toStrictEqual([{ ...RANGE, values: ["", ""] }]);
    });

    it("toggles a text rule, leaving the options picked of its attribute", () => {
      const contains: QueryFilterRule = {
        field: "parity",
        operator: "CONTAINS",
        values: [],
      };
      const added = toChangedRules(RULES, ["text:parity"], CATALOG.attributes);

      expect(added).toStrictEqual([...RULES, contains]);
      expect(toPickedValues(added, new Set(added.slice(-1)))).toContain(
        "text:parity",
      );
      expect(
        toChangedRules(added, ["text:parity"], CATALOG.attributes),
      ).toStrictEqual(RULES);
    });

    it("removes a ticked field's rules", () => {
      expect(
        toChangedRules(RULES, ["range:digits"], CATALOG.attributes),
      ).toStrictEqual(RULES.slice(0, 3));
    });

    it("adds several picks, and clears several", () => {
      const added = ["parity/even", "parity/odd", "range:digits"];
      const rules = toChangedRules([], added, CATALOG.attributes);

      expect(rules).toStrictEqual([
        { ...EVEN, values: ["even", "odd"] },
        { ...RANGE, values: ["", ""] },
      ]);
      expect(toChangedRules(rules, added, CATALOG.attributes)).toStrictEqual(
        [],
      );
    });
  });

  describe(toOpener, () => {
    it("keeps a category, a disabled and a solo text leaf on an attribute", () => {
      const parity = {
        category: "Kinds",
        continuous: { kind: "text", operators: ["CONTAINS"] },
        disabled: true,
        discrete: { options: [{ name: "Even", slug: "even" }] },
        keywords: ["odd"],
        name: "Parity",
        slug: "parity",
        strips: ["filter"],
      } as const;
      const { items, targets } = toOpener(
        { ...CATALOG, attributes: [parity] },
        [],
        toGroupRows([parity], false),
      );

      expect(items).toMatchObject([
        {
          children: [
            {
              children: [
                { value: "parity/even" },
                { solo: true, value: "text:parity" },
              ],
              disabled: true,
              value: "parity",
            },
          ],
          label: "Kinds",
        },
      ]);
      expect(targets).toMatchObject([
        {
          children: [
            { disabled: true, keywords: ["odd"], value: "both:parity" },
          ],
        },
      ]);
    });
  });

  describe(toFilterLimit, () => {
    it("weighs every value a change would add together", () => {
      const toLimit = toFilterLimit(4);
      const limit = toLimit((added) =>
        toChangedRules([], added, CATALOG.attributes),
      );

      expect(limit?.blocks(["parity/even"])).toBe(false);
      expect(limit?.blocks(["parity/even", "parity/odd"])).toBe(false);
      expect(limit?.blocks(["parity/even", "parity/odd", "parity/two"])).toBe(
        true,
      );
    });
  });
});
