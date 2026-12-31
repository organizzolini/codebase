import { describe, expect, it } from "vitest";

import {
  countSetKeys,
  isSet,
  isWithinFilterTreeLimits,
  readNumber,
  readRoot,
} from "./query-inputs.utilities";

const limits = { depth: 8, nodes: 64, rangeOperator: "between" };

const leaf = {
  condition: {
    field: "group",
    operator: "is" as const,
    values: ["filter"],
  },
};

/** A filter leaf wrapped in NOT nodes, so the leaf sits at the given depth. */
function chain(depth: number): unknown {
  let node: unknown = leaf;
  for (let level = 1; level < depth; level++) node = { not: node };

  return node;
}

describe("query inputs utilities", () => {
  describe(isSet, () => {
    it("treats null and undefined as unset and everything else as set", () => {
      expect.hasAssertions();

      expect(isSet(null)).toBe(false);
      expect(isSet(undefined)).toBe(false);
      expect(isSet(0)).toBe(true);
      expect(isSet("")).toBe(true);
    });
  });

  describe(countSetKeys, () => {
    it("counts only the keys a node sets", () => {
      expect.hasAssertions();

      expect(countSetKeys({ ...leaf, not: null })).toBe(1);
      expect(countSetKeys({ and: [leaf], or: null })).toBe(1);
    });
  });

  describe(readNumber, () => {
    it.each([
      ["-1.5", -1.5],
      ["2e+3", 2000],
      ["0x10", Number.NaN],
      ["", Number.NaN],
      ["1e+999", Number.POSITIVE_INFINITY],
    ])("reads %j as %d", (value, expected) => {
      expect(readNumber(value)).toBe(expected);
    });
  });

  describe(readRoot, () => {
    it("reads the root of a raw filtering input and nothing else", () => {
      expect.hasAssertions();

      expect(readRoot({ root: leaf })).toStrictEqual(leaf);
      expect(readRoot("not a record")).toBeUndefined();
    });
  });

  describe(isWithinFilterTreeLimits, () => {
    it("accepts a tree within both limits", () => {
      expect.hasAssertions();

      expect(
        isWithinFilterTreeLimits(
          {
            and: [leaf, { not: { or: [leaf, leaf] } }],
          },
          limits,
        ),
      ).toBe(true);
    });

    it("refuses a tree deeper than its limit", () => {
      expect.hasAssertions();

      expect(isWithinFilterTreeLimits(chain(9), limits)).toBe(false);
    });

    it("refuses a tree with more nodes than its limit", () => {
      expect.hasAssertions();

      const wide = { and: Array.from({ length: 64 }, () => leaf) };

      expect(isWithinFilterTreeLimits(wide, limits)).toBe(false);
    });

    it("counts no bound of a range, and every value of a longer list", () => {
      expect.hasAssertions();

      const listed = (operator: string, length: number): unknown => ({
        condition: { operator, values: Array.from({ length }, () => "1") },
      });

      expect(
        isWithinFilterTreeLimits(listed("between", 2), {
          ...limits,
          nodes: 1,
        }),
      ).toBe(true);
      expect(isWithinFilterTreeLimits(listed("between", 64), limits)).toBe(
        false,
      );
    });

    it("refuses a 10,000-deep chain without recursing", () => {
      expect.hasAssertions();

      expect(isWithinFilterTreeLimits(chain(10_000), limits)).toBe(false);
    });
  });
});
