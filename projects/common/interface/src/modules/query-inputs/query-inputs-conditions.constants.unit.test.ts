import { describe, expect, it } from "vitest";

import {
  CONDITION_MAXIMUM_LENGTH,
  CONDITION_MAXIMUM_VALUES,
  queryInputSchema,
  SELECTING_MAXIMUM_ATTRIBUTES,
} from "./query-inputs.constants";
import { ConditionOperator } from "./query-inputs.entities";

const pagination = { page: 1, size: 10 };

const textOperators = [
  ConditionOperator.CONTAINS,
  ConditionOperator.MATCHES,
  ConditionOperator.MEANS,
  ConditionOperator.SIMILAR_TO,
  ConditionOperator.STARTS_WITH,
];

/** The selection a query parses to, or undefined when it is refused. */
function parsedSelection(selecting: unknown): unknown {
  return queryInputSchema.safeParse({ pagination, selecting }).data?.selecting;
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
  return queryInputSchema.safeParse({ filtering: { root }, pagination })
    .success;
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
        [["6", "5"]],
        [["1"]],
        [["1", "2", "3"]],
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

      it.each([[[]], [[""]], [["weight/light"]]])("refuses %j", (values) => {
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

    describe("limits", () => {
      it("holds at most the most values", () => {
        expect.hasAssertions();

        const values = (count: number): string[] =>
          Array.from({ length: count }, (_, index) => `value-${index}`);

        expect(
          parsesCondition(
            ConditionOperator.IS,
            values(CONDITION_MAXIMUM_VALUES),
          ),
        ).toBe(true);
        expect(
          parsesCondition(
            ConditionOperator.IS,
            values(CONDITION_MAXIMUM_VALUES + 1),
          ),
        ).toBe(false);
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
