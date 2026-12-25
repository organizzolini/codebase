import { describe, expect, it } from "vitest";

import { BUCKETS } from "@codebase/enumerrans-core";

import {
  boundsAt,
  carriedTagsOf,
  columnOf,
  largestFractionAtMost,
  smallestFractionAtLeast,
  tagColumnOf,
} from "./filtering-sql.utilities";

import type { BucketDefinition } from "@codebase/enumerrans-core";

/** The fraction as `numerator/denominator`. */
function atLeast(text: string, maximumDenominator: number): string {
  const { denominator, numerator } = smallestFractionAtLeast(text, {
    limit: 1000,
    maximumDenominator,
  });

  return `${numerator}/${denominator}`;
}

/** The bucket set of counts in tens. */
function tens(): BucketDefinition {
  const found = BUCKETS.find(({ slug }) => slug === "divisor-count-by-10");
  if (found === undefined) throw new Error("No bucket set");

  return found;
}

describe("filtering SQL utilities", () => {
  describe(smallestFractionAtLeast, () => {
    it.each([
      ["5", "5/1"],
      ["5.0000000000000000001", "6/1"],
      ["-2.5", "-2/1"],
      ["-0.5", "0/1"],
      ["1e-999999999", "1/1"],
      ["-1e-999999999", "0/1"],
      ["1e+21", "1000/1"],
      ["-1e+21", "-1000/1"],
      ["2.5e1", "25/1"],
    ])("rounds %s up to %s", (text, expected) => {
      expect.hasAssertions();

      expect(atLeast(text, 1)).toBe(expected);
    });

    it.each([
      ["2.5", "5/2"],
      ["1.1", "11/10"],
      ["0.1e1", "1/1"],
      ["1.33333333333333333333333333", "4/3"],
      ["1.33333333333333333333333334", "1333331/999998"],
    ])("finds the smallest fraction at least %s", (text, expected) => {
      expect.hasAssertions();

      expect(atLeast(text, 1_000_000)).toBe(expected);
    });

    it("agrees with trying every denominator", () => {
      expect.hasAssertions();

      const maximum = 12;
      for (let thousandths = -3000; thousandths <= 3000; thousandths += 7) {
        let best = Number.POSITIVE_INFINITY;
        for (let denominator = 1; denominator <= maximum; denominator += 1) {
          const numerator = Math.ceil((thousandths * denominator) / 1000);
          best = Math.min(best, numerator / denominator);
        }
        const found = smallestFractionAtLeast(String(thousandths / 1000), {
          limit: 1000,
          maximumDenominator: maximum,
        });

        // Adding zero turns -0 into 0.
        expect(found.numerator / found.denominator + 0).toBe(best + 0);
      }
    });

    it.each([
      ["0e+300000000", "0/1"],
      ["0.000e300000000", "0/1"],
      ["-0e300000000", "0/1"],
      [`${"1".repeat(2000)}e-2000`, "1/9"],
      [`-${"1".repeat(2000)}e-999999999`, "0/1"],
      [`0.${"0".repeat(2000)}1e-999999999`, "1/1000000"],
    ])("answers %s at once", (text, expected) => {
      expect.hasAssertions();

      const started = performance.now();

      expect(atLeast(text, 1_000_000)).toBe(expected);
      expect(performance.now() - started).toBeLessThan(1000);
    });
  });

  describe(largestFractionAtMost, () => {
    it.each([
      ["5", 1, "5/1"],
      ["4.9999999999999999999", 1, "4/1"],
      ["2.5", 1, "2/1"],
      ["-2.5", 1, "-3/1"],
      ["0", 1, "0/1"],
      ["1e+21", 1, "1000/1"],
      ["-1e+21", 1, "-1000/1"],
      ["1e-999999999", 1, "0/1"],
      ["1.33333333333333333333333334", 1_000_000, "4/3"],
      ["1.33333333333333333333333333", 1_000_000, "1333333/1000000"],
    ])("rounds %s down", (text, maximumDenominator, expected) => {
      expect.hasAssertions();

      const { denominator, numerator } = largestFractionAtMost(text, {
        limit: 1000,
        maximumDenominator,
      });

      expect(`${numerator}/${denominator}`).toBe(expected);
    });
  });

  describe(carriedTagsOf, () => {
    it("reads a branch no number carries from its children, but not a disabled one", () => {
      expect(carriedTagsOf("divisor-averages")).toStrictEqual([
        "harmonic",
        "sublime",
      ]);
      expect(carriedTagsOf("near-misses")).toStrictEqual([
        "almost-perfect",
        "near-perfect",
      ]);
    });

    it("reads a carried branch and a tag with no children themselves", () => {
      expect(carriedTagsOf("multi-perfect")).toStrictEqual(["multi-perfect"]);
      expect(carriedTagsOf("prime")).toStrictEqual(["prime"]);
    });
  });

  describe(boundsAt, () => {
    it("answers the bounds of the bucket starting there", () => {
      expect(boundsAt(tens(), "20")).toStrictEqual({ end: 30, start: 20 });
    });

    it("refuses a start no bucket has", () => {
      expect(() => boundsAt(tens(), "25")).toThrow(
        new RangeError("No bucket of divisor-count-by-10 starts at 25."),
      );
    });
  });

  describe(columnOf, () => {
    it("is the column of the bucket set's field", () => {
      expect(columnOf(tens())).toBe("divisor_count");
    });
  });

  describe(tagColumnOf, () => {
    it("spells a tag's slug as its column", () => {
      expect(tagColumnOf("magnitude-1-10")).toBe("magnitude_1_10");
    });
  });
});
