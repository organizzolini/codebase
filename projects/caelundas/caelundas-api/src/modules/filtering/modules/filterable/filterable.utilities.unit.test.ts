import { describe, expect, it } from "vitest";

import { EventFilterCombinator } from "../rules/event-filter-combinator.entities";

import { sanitizeFilter } from "./filterable.utilities";

import type { EventFilterGroupEntity } from "../rules/event-filter.entities";

const BLOCKED = new Set(["header"]);
const RULE = {
  operator: "is_any_of",
  path: ["tag:root"],
  values: ["header", "leaf"],
};

describe("filterable", () => {
  describe(sanitizeFilter, () => {
    it("drops a blocked tag from a rule and keeps the rest", () => {
      const filter: EventFilterGroupEntity = {
        combinator: EventFilterCombinator.AND,
        rules: [RULE],
      };

      expect(sanitizeFilter(filter, BLOCKED)?.rules).toStrictEqual([
        { ...RULE, values: ["leaf"] },
      ]);
    });

    it("drops a rule left with none of its values, in nested groups too", () => {
      const filter: EventFilterGroupEntity = {
        combinator: EventFilterCombinator.OR,
        groups: [
          {
            combinator: EventFilterCombinator.AND,
            rules: [{ ...RULE, values: ["header"] }],
          },
        ],
        rules: [{ ...RULE, values: ["header"] }],
      };
      const clean = sanitizeFilter(filter, BLOCKED);

      expect(clean?.rules).toStrictEqual([]);
      expect(clean?.groups?.[0]?.rules).toStrictEqual([]);
    });

    it("leaves other fields, rules with no values and an unblocked filter alone", () => {
      const date = { operator: "between", path: ["date"], values: ["header"] };
      const empty = { operator: "is_any_of", path: ["tag:root"], values: [] };
      const filter: EventFilterGroupEntity = {
        combinator: EventFilterCombinator.AND,
        rules: [date, empty],
      };

      expect(sanitizeFilter(filter, BLOCKED)?.rules).toStrictEqual([
        date,
        empty,
      ]);
      expect(sanitizeFilter(filter, new Set())).toBe(filter);
      expect(sanitizeFilter(null, BLOCKED)).toBeNull();
      expect(sanitizeFilter(undefined, BLOCKED)).toBeUndefined();
    });
  });

  describe("optional parts", () => {
    it("keeps a rule's negation when it is set", () => {
      expect(
        sanitizeFilter(
          {
            combinator: EventFilterCombinator.AND,
            rules: [{ ...RULE, negated: true }],
          },
          BLOCKED,
        )?.rules,
      ).toStrictEqual([{ ...RULE, negated: true, values: ["leaf"] }]);
    });

    it("reads a filter with no rules or groups, and a rule with no values", () => {
      expect(
        sanitizeFilter({ combinator: EventFilterCombinator.AND }, BLOCKED),
      ).toStrictEqual({
        combinator: EventFilterCombinator.AND,
        groups: [],
        rules: [],
      });
      expect(
        sanitizeFilter(
          {
            combinator: EventFilterCombinator.AND,
            rules: [{ operator: "is_set", path: ["tag:root"] }],
          },
          BLOCKED,
        )?.rules,
      ).toStrictEqual([{ operator: "is_set", path: ["tag:root"] }]);
    });
  });
});
