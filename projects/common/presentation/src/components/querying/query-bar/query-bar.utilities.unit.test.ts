import { renderHook } from "@testing-library/react";
import { describe, expect, expectTypeOf, it } from "vitest";
import { EMPTY_QUERY, FULL_QUERY } from "./query-bar.fixtures";
import { hasScoredRule, toQueryInput } from "./query-bar.utilities";

import type {
  QueryFilterRule,
  QueryInputShape,
  QueryOperator,
  QueryState,
} from "./query-bar.types";
import { useQueryCatalog } from "./hooks/use-query-catalog/use-query-catalog";

const { countFilterNodes } = renderHook(() => useQueryCatalog()).result.current;

/** The interface's `QueryInput`, copied by shape: its optional slices, a required pagination. */
interface InterfaceFilterNodeInput {
  and?: InterfaceFilterNodeInput[] | null;
  condition?: null | {
    field: string;
    operator: QueryOperator;
    values: string[];
  };
  not?: InterfaceFilterNodeInput | null;
  or?: InterfaceFilterNodeInput[] | null;
}

interface InterfaceQueryInput {
  filtering?: null | { root: InterfaceFilterNodeInput };
  grouping?: null | { filters?: null | string[]; levels: string[] };
  pagination: { page: number; size: number };
  path?: null | string[];
  selecting?: null | { attributes: string[] };
  sorting?: null | {
    levels: { field: string; order: "ASCENDING" | "DESCENDING" }[];
  };
  viewing?: null | { view: string };
}

describe("query-bar utilities", () => {
  describe(hasScoredRule, () => {
    it.each<[QueryOperator, string[], boolean | undefined, boolean]>([
      ["MATCHES", ["am"], undefined, true],
      ["SIMILAR_TO", ["am"], undefined, true],
      ["MEANS", ["am"], undefined, true],
      ["CONTAINS", ["am"], undefined, false],
      ["MATCHES", [], undefined, false],
      ["MATCHES", [" "], undefined, false],
      ["MATCHES", ["am"], true, false],
    ])(
      "reads %s %j, negated %s, as %s",
      (operator, values, negated, scored) => {
        expect(
          hasScoredRule({
            ...EMPTY_QUERY,
            filtering: {
              rules: [{ field: "title", negated, operator, values }],
            },
          }),
        ).toBe(scored);
      },
    );

    it.each<[QueryOperator, QueryOperator, boolean]>([
      ["CONTAINS", "IS", true],
      ["IS", "STARTS_WITH", true],
      ["IS", "ANY", false],
      ["GTE", "IS", false],
    ])("reads %s or %s as %s", (first, second, scored) => {
      const rules = [first, second].map((operator, index) => ({
        either: "or-1",
        field: `field-${index}`,
        operator,
        values: ["1"],
      }));

      expect(hasScoredRule({ ...EMPTY_QUERY, filtering: { rules } })).toBe(
        scored,
      );
    });
  });

  describe("alternatives", () => {
    const alternative = (
      field: string,
      values: string[] = ["am"],
    ): QueryFilterRule => ({
      either: "search",
      field,
      operator: "CONTAINS",
      values,
    });
    const node = (field: string): object => ({
      condition: { field, operator: "CONTAINS", values: ["am"] },
    });
    const { either: _either, ...required } = alternative("c");
    const read = (rules: QueryFilterRule[]): QueryState => ({
      ...EMPTY_QUERY,
      filtering: { rules },
    });

    it("scores two alternatives, but none that is excluded", () => {
      const excluded = { ...alternative("b"), negated: true };

      expect(hasScoredRule(read([alternative("a"), alternative("b")]))).toBe(
        true,
      );
      expect(hasScoredRule(read([excluded, excluded]))).toBe(false);
    });

    it("sends rules of one name as any, beside those required", () => {
      const rules = [alternative("a"), required, alternative("b")];

      expect(toQueryInput(read(rules)).filtering).toStrictEqual({
        root: { and: [{ or: [node("a"), node("b")] }, node("c")] },
      });
      // Two nodes a condition, the root, and the or.
      expect(countFilterNodes(rules)).toBe(8);
      expect(hasScoredRule(read(rules))).toBe(true);
    });

    it("requires the only one with a value", () => {
      const rules = [alternative("a"), alternative("b", [" "])];

      expect(toQueryInput(read(rules)).filtering).toStrictEqual({
        root: { and: [node("a")] },
      });
      expect(countFilterNodes(rules)).toBe(3);
      expect(hasScoredRule(read(rules))).toBe(false);
    });
  });

  describe("a sort by relevance", () => {
    const matches: QueryFilterRule = {
      field: "title",
      operator: "MATCHES",
      values: ["am"],
    };

    it("is left to the API while it is only the default", () => {
      expect(
        toQueryInput({ ...EMPTY_QUERY, filtering: { rules: [matches] } }),
      ).not.toHaveProperty("sorting");
    });
  });

  describe("text values", () => {
    it.each(["a/b", "a, b", `"a" 'b'`, "amāre "])(
      "sends %j as typed",
      (text) => {
        const rule: QueryFilterRule = {
          field: "title",
          operator: "CONTAINS",
          values: [text, " "],
        };

        expect(
          toQueryInput({ ...EMPTY_QUERY, filtering: { rules: [rule] } })
            .filtering,
        ).toStrictEqual({
          root: {
            and: [
              {
                condition: {
                  field: "title",
                  operator: "CONTAINS",
                  values: [text],
                },
              },
            ],
          },
        });
      },
    );
  });

  describe(toQueryInput, () => {
    it("asks for the first offered size when 50 is not one", () => {
      expect(toQueryInput(EMPTY_QUERY, [10, 20]).pagination.size).toBe(10);
      expect(toQueryInput(EMPTY_QUERY, [25, 50]).pagination.size).toBe(50);
      expect(toQueryInput(FULL_QUERY, [10]).pagination.size).toBe(25);
    });

    it("sends a range turned outside as its negation", () => {
      const condition = {
        field: "digits",
        operator: "BETWEEN" as const,
        values: ["3", "5"],
      };

      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: { rules: [{ ...condition, negated: true }] },
        }).filtering,
      ).toStrictEqual({ root: { and: [{ not: { condition } }] } });
    });

    it("leaves out an outside range with no bound", () => {
      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: {
            rules: [
              {
                field: "digits",
                negated: true,
                operator: "BETWEEN",
                values: ["", ""],
              },
            ],
          },
        }),
      ).not.toHaveProperty("filtering");
    });

    it("drops the layout and display and keeps every other slice", () => {
      expect(toQueryInput(FULL_QUERY)).toStrictEqual({
        filtering: {
          root: {
            and: [
              {
                condition: {
                  field: "parity",
                  operator: "IS",
                  values: ["even"],
                },
              },
            ],
          },
        },
        grouping: { levels: ["parity"] },
        pagination: { page: 3, size: 25 },
        selecting: { attributes: ["digits", "prime"] },
        sorting: { levels: [{ field: "digits", order: "ASCENDING" }] },
        viewing: { view: "overview" },
      });
    });

    it("writes each rule as a condition, under not when negated", () => {
      const range: QueryFilterRule = {
        field: "digits",
        operator: "BETWEEN",
        values: ["40", "100"],
      };
      const primes: QueryFilterRule = {
        field: "primes",
        negated: true,
        operator: "IS",
        values: ["two", "three"],
      };

      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: { rules: [range, primes] },
        }).filtering,
      ).toStrictEqual({
        root: {
          and: [
            {
              condition: {
                field: "digits",
                operator: "BETWEEN",
                values: ["40", "100"],
              },
            },
            {
              not: {
                condition: {
                  field: "primes",
                  operator: "IS",
                  values: ["two", "three"],
                },
              },
            },
          ],
        },
      });
    });

    it("leaves out a rule with no values, and then filtering", () => {
      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: {
            rules: [
              {
                field: "parity",
                negated: true,
                operator: "IS",
                values: [],
              },
              { field: "digits", operator: "BETWEEN", values: ["", ""] },
            ],
          },
        }),
      ).not.toHaveProperty("filtering");
    });

    it("sends the group filters, and never the opened headings", () => {
      const input = toQueryInput({
        ...EMPTY_QUERY,
        grouping: { filters: ["parity/even"], levels: ["parity"] },
        open: { even: 2 },
      });

      expect(input.grouping).toStrictEqual({
        filters: ["parity/even"],
        levels: ["parity"],
      });
      expect(input).not.toHaveProperty("open");
    });

    it("names the first page of fifty when the query names none, and leaves absent slices out", () => {
      expect(toQueryInput(EMPTY_QUERY)).toStrictEqual({
        pagination: { page: 1, size: 50 },
      });
    });

    it("is assignable to the interface's input, and holds no key it lacks", () => {
      expectTypeOf<QueryInputShape>().toExtend<InterfaceQueryInput>();
      expectTypeOf<keyof QueryInputShape>().toExtend<
        keyof InterfaceQueryInput
      >();
      expectTypeOf(toQueryInput(FULL_QUERY)).toExtend<InterfaceQueryInput>();
    });
  });

  describe("comparison rules", () => {
    const query = (
      operator: "EQ" | "NOT_BETWEEN",
      values: string[],
    ): QueryState => ({
      ...EMPTY_QUERY,
      filtering: { rules: [{ field: "hour", operator, values }] },
    });

    it("sends nothing while a comparison has no value", () => {
      expect(toQueryInput(query("EQ", []))).not.toHaveProperty("filtering");
    });

    it("refuses to send a worded comparison, which no node holds", () => {
      expect(() => toQueryInput(query("EQ", ["9"]))).toThrow(
        "No filter node compares hour.",
      );
    });
  });
});
