import { describe, expect, it } from "vitest";

import {
  CONDITION_MAXIMUM_LENGTH,
  FILTER_MAXIMUM_NODES,
  queryInputSchema,
  SELECTING_MAXIMUM_ATTRIBUTES,
} from "./query-inputs.constants";
import { ConditionOperator } from "./query-inputs.entities";

const pagination = { page: 1, size: 10 };

const schema = queryInputSchema();

const numberOperators = [
  ConditionOperator.AT_LEAST,
  ConditionOperator.AT_MOST,
  ConditionOperator.GREATER_THAN,
  ConditionOperator.LESS_THAN,
];

const textOperators = [
  ConditionOperator.ALL_OF,
  ConditionOperator.CONTAINS,
  ConditionOperator.MATCHES,
  ConditionOperator.MEANS,
  ConditionOperator.SIMILAR_TO,
  ConditionOperator.STARTS_WITH,
];

/** The selection a query parses to, or undefined when it is refused. */
function parsedSelection(selecting: unknown): unknown {
  return schema.safeParse({ pagination, selecting }).data?.selecting;
}

/** Whether a query filtering by one condition on a field parses. */
function parsesCondition(
  operator: ConditionOperator,
  values: string[],
): boolean {
  return parsesRoot({ condition: { field: "weight", operator, values } });
}

/** Whether a query with only the given filtering root parses. */
function parsesRoot(root: unknown): boolean {
  return schema.safeParse({ filtering: { root }, pagination }).success;
}

/** That many option slugs. */
function values(count: number): string[] {
  return Array.from({ length: count }, (_, index) => `value-${index}`);
}

describe("queryInputSchema conditions and attributes", () => {
  describe("filter conditions", () => {
    describe("between", () => {
      it.each([
        ["1", "5"],
        ["", "5"],
        ["1", ""],
        ["-2.5", "-1"],
        ["3", "3"],
        ["1e-7", "1e+21"],
        ["-1.5e-7", ""],
        ["2026-01-31", "2026-02-01"],
        ["2026-02-01", "2026-02-01"],
        ["2028-02-29", ""],
        ["", "2026-12-31"],
      ])("accepts the sides %j and %j", (start, end) => {
        expect.hasAssertions();

        expect(parsesCondition(ConditionOperator.BETWEEN, [start, end])).toBe(
          true,
        );
      });

      it.each([
        [["", ""]],
        [["one", "5"]],
        [["1", " "]],
        [["1", "Infinity"]],
        [["0x10", ""]],
        [[" 5 ", ""]],
        [["", "1e3"]],
        [["", ".5"]],
        [["", "1e+999"]],
        [["6", "5"]],
        [["1"]],
        [["1", "2", "3"]],
        [["2026-02-02", "2026-02-01"]],
        [["2026-02-29", ""]],
        [["2026-13-01", ""]],
        [["", "2026-2-1"]],
        [["2026-02-01T00:00:00Z", ""]],
        [["2026-02-01", "3000"]],
        [["5", "2026-02-01"]],
      ])("refuses %j", (values) => {
        expect.hasAssertions();

        expect(parsesCondition(ConditionOperator.BETWEEN, values)).toBe(false);
      });
    });

    describe("is", () => {
      it("accepts one or more option slugs", () => {
        expect.hasAssertions();

        expect(parsesCondition(ConditionOperator.IS, ["light-kind"])).toBe(
          true,
        );
        expect(parsesCondition(ConditionOperator.IS, ["light", "heavy"])).toBe(
          true,
        );
      });

      it.each(["amō", "Amor", "is to love", "weight/light"])(
        "accepts the exact text %j",
        (value) => {
          expect.hasAssertions();

          expect(parsesCondition(ConditionOperator.IS, [value])).toBe(true);
        },
      );

      it.each([[[]], [[""]], [["light", "  "]]])("refuses %j", (values) => {
        expect.hasAssertions();

        expect(parsesCondition(ConditionOperator.IS, values)).toBe(false);
      });
    });

    describe("text operators", () => {
      it.each(textOperators)("accepts text for %s", (operator) => {
        expect.hasAssertions();

        expect(parsesCondition(operator, ["a b", "c"])).toBe(true);
      });

      it.each(textOperators)(
        "refuses no value or a blank one for %s",
        (operator) => {
          expect.hasAssertions();

          expect(parsesCondition(operator, [])).toBe(false);
          expect(parsesCondition(operator, ["a", "  "])).toBe(false);
        },
      );
    });

    describe("any", () => {
      it.each([[[]], [["light"]], [["light", "heavy"]]])(
        "accepts the exceptions %j",
        (exceptions) => {
          expect.hasAssertions();

          expect(parsesCondition(ConditionOperator.ANY, exceptions)).toBe(true);
        },
      );

      it("refuses a blank exception", () => {
        expect.hasAssertions();

        expect(parsesCondition(ConditionOperator.ANY, ["light", " "])).toBe(
          false,
        );
      });
    });

    describe("number comparisons", () => {
      it.each(numberOperators)("accepts one number for %s", (operator) => {
        expect.hasAssertions();

        for (const value of ["0", "-2.5", "1e-7", "1e+21"]) {
          expect(parsesCondition(operator, [value])).toBe(true);
        }
      });

      it.each(numberOperators)(
        "refuses anything but one number for %s",
        (operator) => {
          expect.hasAssertions();

          for (const refused of [
            [],
            [""],
            [" 5 "],
            ["five"],
            ["1e3"],
            ["1e+999"],
            ["1", "2"],
          ]) {
            expect(parsesCondition(operator, refused)).toBe(false);
          }
        },
      );
    });

    describe("limits", () => {
      it("counts each exception toward the most nodes of a tree", () => {
        expect.hasAssertions();

        expect(
          parsesCondition(
            ConditionOperator.ANY,
            values(FILTER_MAXIMUM_NODES - 1),
          ),
        ).toBe(true);
        expect(
          parsesCondition(ConditionOperator.ANY, values(FILTER_MAXIMUM_NODES)),
        ).toBe(false);
      });

      it("refuses a long range by the tree's limit, before walking it", () => {
        expect.hasAssertions();

        const condition = {
          field: "weight",
          operator: ConditionOperator.BETWEEN,
          values: values(FILTER_MAXIMUM_NODES),
        };
        const result = schema.safeParse({
          filtering: { root: { condition } },
          pagination,
        });

        expect(result.error?.issues).toStrictEqual([
          expect.objectContaining({
            message: expect.stringContaining("A filter tree is at most"),
          }),
        ]);
      });

      it("counts each value toward the most nodes of a tree", () => {
        expect.hasAssertions();

        // The condition is one node beside its values.
        expect(
          parsesCondition(
            ConditionOperator.IS,
            values(FILTER_MAXIMUM_NODES - 1),
          ),
        ).toBe(true);
        expect(
          parsesCondition(ConditionOperator.IS, values(FILTER_MAXIMUM_NODES)),
        ).toBe(false);
      });

      it("counts the values of every condition of a tree together", () => {
        expect.hasAssertions();

        const condition = (count: number): unknown => ({
          condition: {
            field: "weight",
            operator: ConditionOperator.IS,
            values: values(count),
          },
        });
        // The root, two conditions and 61 values make 64 nodes.
        expect(parsesRoot({ or: [condition(30), condition(31)] })).toBe(true);
        expect(parsesRoot({ or: [condition(31), condition(31)] })).toBe(false);
      });

      it("counts a range as one node, whatever its values", () => {
        expect.hasAssertions();

        const range = {
          condition: {
            field: "weight",
            operator: ConditionOperator.BETWEEN,
            values: ["1", "2"],
          },
        };
        const ranges = (count: number): unknown => ({
          and: Array.from({ length: count }, () => range),
        });

        expect(parsesRoot(ranges(FILTER_MAXIMUM_NODES - 1))).toBe(true);
        expect(parsesRoot(ranges(FILTER_MAXIMUM_NODES))).toBe(false);
      });

      it("holds at most the most characters in a value", () => {
        expect.hasAssertions();

        const value = "a".repeat(CONDITION_MAXIMUM_LENGTH);

        expect(parsesCondition(ConditionOperator.CONTAINS, [value])).toBe(true);
        expect(parsesCondition(ConditionOperator.CONTAINS, [`${value}a`])).toBe(
          false,
        );
      });
    });

    describe("node", () => {
      const condition = {
        field: "weight",
        operator: ConditionOperator.IS,
        values: ["light"],
      };

      it("nests under the tree's keys", () => {
        expect.hasAssertions();

        expect(parsesRoot({ not: { or: [{ condition }] } })).toBe(true);
      });

      it("refuses a node that sets a condition and another key", () => {
        expect.hasAssertions();

        expect(parsesRoot({ condition, not: { condition } })).toBe(false);
      });

      it("refuses a field that is not a slug", () => {
        expect.hasAssertions();

        expect(
          parsesRoot({ condition: { ...condition, field: "weight/light" } }),
        ).toBe(false);
      });
    });
  });

  describe("condition operators", () => {
    it("are exactly these", () => {
      expect.hasAssertions();

      expect(ConditionOperator).toStrictEqual({
        ALL_OF: "all-of",
        ANY: "any",
        AT_LEAST: "at-least",
        AT_MOST: "at-most",
        BETWEEN: "between",
        CONTAINS: "contains",
        GREATER_THAN: "greater-than",
        IS: "is",
        LESS_THAN: "less-than",
        MATCHES: "matches",
        MEANS: "means",
        SIMILAR_TO: "similar-to",
        STARTS_WITH: "starts-with",
      });
    });
  });

  describe("explicit nulls", () => {
    it.each([
      "filtering",
      "grouping",
      "path",
      "selecting",
      "sorting",
      "viewing",
    ])("reads a null %s as an unset one", (key) => {
      expect.hasAssertions();

      expect(schema.safeParse({ [key]: null, pagination }).data).toStrictEqual({
        [key]: null,
        pagination,
      });
    });

    it("reads null grouping filters as unset ones", () => {
      expect.hasAssertions();

      expect(
        schema.safeParse({
          grouping: { filters: null, levels: ["weight"] },
          pagination,
        }).success,
      ).toBe(true);
    });

    it("reads a node's other keys given null", () => {
      expect.hasAssertions();

      const condition = {
        field: "weight",
        operator: ConditionOperator.IS,
        values: ["light"],
      };

      expect(parsesRoot({ and: null, condition, not: null, or: null })).toBe(
        true,
      );
    });
  });

  describe("selecting attributes", () => {
    it("requires the attributes, an empty list selecting none", () => {
      expect.hasAssertions();

      expect(parsedSelection({ attributes: [] })).toStrictEqual({
        attributes: [],
      });
      expect(parsedSelection({})).toBeUndefined();
      expect(parsedSelection({ attributes: null })).toBeUndefined();
    });

    it("holds at most the most attributes", () => {
      expect.hasAssertions();

      const attributes = (count: number): string[] =>
        Array.from({ length: count }, (_, index) => `attribute-${index}`);

      expect(
        parsedSelection({
          attributes: attributes(SELECTING_MAXIMUM_ATTRIBUTES),
        }),
      ).toBeDefined();
      expect(
        parsedSelection({
          attributes: attributes(SELECTING_MAXIMUM_ATTRIBUTES + 1),
        }),
      ).toBeUndefined();
    });
  });
});
