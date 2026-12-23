import { describe, expect, it } from "vitest";

import { toGroupNodes } from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { listRelations } from "../../../query-menu-tree/query-menu-tree.utilities";
import { CATALOG } from "../../query-bar.fixtures";

import {
  toFilterLimit,
  toOpener,
  toPickedRules,
  toPickedValues,
} from "./filter-strip.utilities";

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

  describe(toOpener, () => {
    it("adds several picks, and clears several", () => {
      const added = ["parity/even", "parity/odd", "range:digits"];
      const rules = toOpener(CATALOG, [], []).toPicked(added);

      expect(rules).toStrictEqual([
        { field: "parity", operator: "IS", values: ["even", "odd"] },
        { ...RANGE, values: ["", ""] },
      ]);
      expect(toOpener(CATALOG, rules, []).toPicked(added)).toStrictEqual([]);
    });

    it("keeps categories, and a text row out of their bulk picks", () => {
      const attributes = [
        {
          category: "Kinds",
          continuous: {
            kind: "text" as const,
            operators: ["CONTAINS" as const],
          },
          discrete: { options: [{ name: "Even", slug: "even" }] },
          name: "Parity",
          slug: "parity",
          strips: ["filter" as const],
        },
      ];
      const catalog = { ...CATALOG, attributes };
      const branches = toGroupNodes(attributes, false);
      const [kinds] = toOpener(catalog, [], branches).items;

      expect(kinds?.label).toBe("Kinds");
      expect(kinds && listRelations(kinds)).toStrictEqual({
        children: [],
        descendants: ["parity/even"],
        leaves: ["parity/even"],
      });
    });
  });

  describe(toFilterLimit, () => {
    it("weighs every value a change would add together", () => {
      const toLimit = toFilterLimit(4);
      const limit = toLimit(toOpener(CATALOG, [], []).toPicked);

      expect(limit?.blocks(["parity/even"])).toBe(false);
      expect(limit?.blocks(["parity/even", "parity/odd"])).toBe(false);
      expect(limit?.blocks(["parity/even", "parity/odd", "parity/two"])).toBe(
        true,
      );
    });
  });
});
