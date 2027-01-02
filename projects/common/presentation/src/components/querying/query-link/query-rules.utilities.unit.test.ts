import { afterEach, describe, expect, it, vi } from "vitest";

import {
  findCountFailure,
  findOrderFailure,
  isRequiredRule,
  listChosenRules,
  listMissingRules,
  readDates,
  readRules,
  toKnownQuery,
  toStatedRules,
} from "./query-rules.utilities";

import type { QueryFilterRule } from "./components/query-language/query-language.types";

const RULE: QueryFilterRule = {
  field: "body",
  operator: "IS",
  values: ["body_sun"],
};

/** The days' rule: two days, or a period's word. */
const days = (...values: readonly string[]): QueryFilterRule => ({
  field: "date",
  operator: "BETWEEN",
  values,
});

const MARCH = days("2026-03-04", "2026-03-20");

/** A required attribute starting on the Sun, and an optional one. */
const ATTRIBUTES = [
  {
    defaultFilter: { operator: "IS", values: ["body_sun"] },
    isFilteringRequired: true,
    slug: "body",
  },
  { defaultFilter: null, isFilteringRequired: false, slug: "sign" },
] as const;

describe("query rules utilities", () => {
  describe(isRequiredRule, () => {
    it("is met by a finished rule on the attribute, negated or not", () => {
      expect(isRequiredRule(RULE, ATTRIBUTES)).toBe(true);
      expect(isRequiredRule({ ...RULE, negated: true }, ATTRIBUTES)).toBe(true);
      expect(isRequiredRule({ ...RULE, field: "sign" }, ATTRIBUTES)).toBe(
        false,
      );
      expect(isRequiredRule({ ...RULE, values: [] }, ATTRIBUTES)).toBe(false);
      expect(isRequiredRule({ ...RULE, either: "a" }, ATTRIBUTES)).toBe(false);
    });
  });

  describe(listMissingRules, () => {
    it("gives the default of a required filter the rules lack", () => {
      expect(listMissingRules([MARCH], ATTRIBUTES)).toStrictEqual([RULE]);
      expect(listMissingRules([MARCH, RULE], ATTRIBUTES)).toStrictEqual([]);
      expect(listMissingRules([], [])).toStrictEqual([]);
    });
  });

  describe(listChosenRules, () => {
    it("leaves out a required filter's rule still on its default", () => {
      const edited = { ...RULE, values: ["body_moon"] };
      const negated = { ...RULE, negated: true };

      expect(listChosenRules([RULE, MARCH], ATTRIBUTES)).toStrictEqual([MARCH]);
      expect(listChosenRules([edited, negated], ATTRIBUTES)).toStrictEqual([
        edited,
        negated,
      ]);
    });
  });

  describe(findCountFailure, () => {
    it("takes two values between, and one otherwise", () => {
      expect(
        findCountFailure({ operator: "BETWEEN", values: ["1", "2"] }),
      ).toBeUndefined();
      expect(findCountFailure({ operator: "BETWEEN", values: ["1"] })).toBe(
        "BETWEEN takes 2.",
      );
      expect(
        findCountFailure({ operator: "AT_LEAST", values: ["1", "2"] }),
      ).toBe("AT_LEAST takes 1.");
    });
  });

  describe(findOrderFailure, () => {
    const between = (...values: readonly string[]): string | undefined =>
      findOrderFailure({ field: "size", operator: "BETWEEN", values });

    it("orders numbers by size, not as text", () => {
      expect(between("9", "10")).toBeUndefined();
      expect(between("10", "9")).toBe("size runs backwards.");
    });

    it("orders days, and leaves an open end or a lone word", () => {
      expect(findOrderFailure(MARCH)).toBeUndefined();
      expect(findOrderFailure(days("2026-03-20", "2026-03-04"))).toBe(
        "date runs backwards.",
      );
      expect(between("10", "")).toBeUndefined();
      expect(findOrderFailure(days("this-month"))).toBeUndefined();
    });
  });

  describe(readDates, () => {
    afterEach(() => {
      vi.unstubAllEnvs();
      vi.useRealTimers();
    });

    it("reads the date rule's ends, or nothing", () => {
      expect(readDates([RULE, MARCH])).toStrictEqual([
        "2026-03-04",
        "2026-03-20",
      ]);
      expect(readDates([RULE])).toBeUndefined();
      expect(readDates(undefined)).toBeUndefined();
    });

    it("is this month wherever the link is opened, January in January", () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2027-01-15T12:00:00Z"));

      expect(readDates([days("this-month")])).toStrictEqual([
        "2027-01-01",
        "2027-01-31",
      ]);
    });

    it("takes the reader's own day, not UTC's", () => {
      vi.stubEnv("TZ", "Pacific/Auckland");
      vi.useFakeTimers({ toFake: ["Date"] });
      // Still March in UTC and New York, already April in Auckland.
      vi.setSystemTime(new Date("2026-03-31T20:00:00Z"));

      expect(readDates([days("this-month")])).toStrictEqual([
        "2026-04-01",
        "2026-04-30",
      ]);
    });
  });

  describe(readRules, () => {
    it("drops the date rule alone", () => {
      expect(readRules([MARCH, RULE])).toStrictEqual([RULE]);
      expect(readRules(undefined)).toStrictEqual([]);
    });
  });

  describe(toKnownQuery, () => {
    const query = {
      filtering: { rules: [{ ...RULE, values: ["body_sun", "body_moon"] }] },
      grouping: { facets: ["body", "sign"] },
      sorting: { facets: [{ field: "sign", order: "ASCENDING" as const }] },
    };

    it("names only the attributes there are", () => {
      expect(toKnownQuery(query, new Set(["body", "body_sun"]))).toStrictEqual({
        filtering: { rules: [RULE] },
        grouping: { facets: ["body"] },
        sorting: undefined,
      });
    });

    it("is none where a rule could match nothing, unless it leaves out", () => {
      const leaving = {
        filtering: { rules: [{ ...RULE, negated: true }] },
      };

      expect(toKnownQuery(query, new Set(["body"]))).toBeUndefined();
      expect(toKnownQuery(leaving, new Set())).toStrictEqual({
        filtering: { rules: [] },
        grouping: undefined,
        sorting: undefined,
      });
    });
  });

  describe(toStatedRules, () => {
    it("leaves out a `negated` that says nothing", () => {
      expect(
        toStatedRules([
          { ...RULE, negated: false },
          { ...RULE, negated: true },
        ]),
      ).toStrictEqual([RULE, { ...RULE, negated: true }]);
    });
  });
});
