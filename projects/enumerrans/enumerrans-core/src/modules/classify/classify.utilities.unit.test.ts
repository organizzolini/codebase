import { describe, expect, it } from "vitest";

import { FIXTURE_TAGS, readValues } from "../../../testing/classify.fixtures";
import {
  aliquotSum,
  divisorCount,
  divisorSum,
} from "../divisors/divisors.utilities";

import {
  classify,
  createRangeContext,
  untouchableSearchBound,
} from "./classify.utilities";

import type { RangeContext, TagSlug } from "./classify.types";

const MAX = 1000;
const context = createRangeContext(MAX);

/** A context holding only n's own entries: building the whole range is too slow. */
function contextOnlyFor(n: number): RangeContext {
  const sigma = new Float64Array(n + 1);
  const counts = new Float64Array(n + 1);
  sigma[n] = Number(divisorSum(BigInt(n)));
  counts[n] = Number(divisorCount(BigInt(n)));

  return {
    ...context,
    divisorCount: counts,
    max: n,
    reached: new Uint8Array(n + 2),
    sigma,
  };
}

/** The integers 1 to MAX that carry a tag, by the tag's classify result. */
function taggedBy(tag: TagSlug): number[] {
  return Array.from({ length: MAX }, (_, index) => index + 1).filter((n) =>
    classify(BigInt(n), context).has(tag),
  );
}

describe(classify, () => {
  describe("matches the OEIS fixtures for n = 1 to 1000", () => {
    it.each(FIXTURE_TAGS)("tags %s as its OEIS sequence", (tag, fixture) => {
      const expected = readValues(fixture).filter((n) => n <= MAX);

      expect(taggedBy(tag)).toStrictEqual(expected);
    });
  });

  describe("hand-checked tags without an OEIS fixture", () => {
    it("tags 1 as the only unit", () => {
      expect(taggedBy("unit")).toStrictEqual([1]);
    });

    it("tags every n >= 2 that is not prime as composite", () => {
      const primes = readValues("abundance/a000040.txt");
      const expected = Array.from(
        { length: MAX - 1 },
        (_, index) => index + 2,
      ).filter((n) => !primes.includes(n));

      expect(taggedBy("composite")).toStrictEqual(expected);
    });

    it("tags 12 as the only sublime number", () => {
      expect(taggedBy("sublime")).toStrictEqual([12]);
    });

    it("tags no quasi-perfect number", () => {
      expect(taggedBy("quasi-perfect")).toStrictEqual([]);
    });

    it("tags the Mersenne primes 3, 7, 31 and 127 below 1000", () => {
      expect(taggedBy("mersenne-prime")).toStrictEqual([3, 7, 31, 127]);
    });

    it("tags 12 as the first quasi-abundant number", () => {
      expect(taggedBy("quasi-abundant")[0]).toBe(12);
    });

    it("tags every n whose sigma(n) exceeds 2n + 1 as quasi-abundant", () => {
      const expected = Array.from(
        { length: MAX },
        (_, index) => index + 1,
      ).filter((n) => divisorSum(BigInt(n)) > BigInt(2 * n + 1));

      expect(taggedBy("quasi-abundant")).toStrictEqual(expected);
    });

    it("tags every n whose sigma(n) is below 2n + 1 as quasi-deficient", () => {
      const expected = Array.from(
        { length: MAX },
        (_, index) => index + 1,
      ).filter((n) => divisorSum(BigInt(n)) < BigInt(2 * n + 1));

      expect(taggedBy("quasi-deficient")).toStrictEqual(expected);
    });

    it("tags the bi-unitary perfect numbers 6, 60 and 90 below 1000", () => {
      expect(taggedBy("bi-unitary-perfect")).toStrictEqual([6, 60, 90]);
    });

    it("tags the infinitary perfect numbers 6, 60 and 90 below 1000", () => {
      expect(taggedBy("infinitary-perfect")).toStrictEqual([6, 60, 90]);
    });

    it("tags 3 and 12 as Robin violators", () => {
      expect(taggedBy("robin-violator").slice(0, 2)).toStrictEqual([3, 4]);
      expect(taggedBy("robin-violator")).toContain(12);
    });
  });

  describe("magnitude and touchability", () => {
    it.each([
      [1, "magnitude-1-10"],
      [10, "magnitude-1-10"],
      [11, "magnitude-11-100"],
      [100, "magnitude-11-100"],
      [101, "magnitude-101-1000"],
      [1000, "magnitude-101-1000"],
      [1001, "magnitude-1001-10000"],
      [10_000, "magnitude-1001-10000"],
      [10_001, "magnitude-10001-100000"],
      [100_000, "magnitude-10001-100000"],
      [100_001, "magnitude-100001-1000000"],
      [1_000_000, "magnitude-100001-1000000"],
    ])("tags %d as %s", (n, expected) => {
      const tags = [...classify(BigInt(n), contextOnlyFor(n))];

      expect(tags.filter((tag) => tag.startsWith("magnitude"))).toStrictEqual([
        expected,
      ]);
    });

    it("throws a RangeError above the largest magnitude", () => {
      expect(() => classify(1_000_001n, contextOnlyFor(1_000_001))).toThrow(
        /magnitude/,
      );
    });

    it("tags as touchable every number it does not tag untouchable", () => {
      const untouchable = new Set(taggedBy("untouchable"));
      const expected = Array.from(
        { length: MAX },
        (_, index) => index + 1,
      ).filter((n) => !untouchable.has(n));

      expect(taggedBy("touchable")).toStrictEqual(expected);
    });

    it("tags as quasi-touchable every number it does not tag quasi-untouchable", () => {
      const untouchable = new Set(taggedBy("quasi-untouchable"));
      const expected = Array.from(
        { length: MAX },
        (_, index) => index + 1,
      ).filter((n) => !untouchable.has(n));

      expect(taggedBy("quasi-touchable")).toStrictEqual(expected);
    });
  });

  describe("untouchable search bound", () => {
    it("pins (max + 1)^2 as the exclusive bound", () => {
      expect(untouchableSearchBound(10_000)).toBe(100_020_001);
    });

    it("keeps every composite m below 2000 above sqrt(m) in s(m)", () => {
      // s(m) > sqrt(m) for composite m, so s(m) = v needs m < v^2 <= bound.
      const shallow = Array.from({ length: 1996 }, (_, index) =>
        BigInt(index + 4),
      )
        .filter((m) => divisorCount(m) > 2n)
        .filter((m) => Number(aliquotSum(m)) <= Math.sqrt(Number(m)));

      expect(shallow).toStrictEqual([]);
    });

    it("matches a brute-force s(m) table below the bound at max = 200", () => {
      const max = 200;
      const bound = untouchableSearchBound(max);
      const brute = new Uint8Array(max + 2);
      for (let m = 1; m < bound; m++) {
        const s = Number(aliquotSum(BigInt(m)));
        if (s >= 1 && s <= max + 1) brute[s] = 1;
      }

      expect(createRangeContext(max).reached).toStrictEqual(brute);
    });
  });

  describe(createRangeContext, () => {
    it("rejects a maximum below 1", () => {
      expect(() => createRangeContext(0)).toThrow(RangeError);
    });

    it("rejects a maximum that is not an integer", () => {
      expect(() => createRangeContext(1.5)).toThrow(RangeError);
    });
  });

  describe("input range", () => {
    it("throws a RangeError rather than read past a sigma table shorter than max", () => {
      const truncated = { ...context, sigma: new Float64Array(3) };

      expect(() => classify(5n, truncated)).toThrow(RangeError);
    });

    it("throws a RangeError for n above the context's max", () => {
      expect(() => classify(BigInt(MAX + 1), context)).toThrow(RangeError);
    });

    it("throws a RangeError for n below 1", () => {
      expect(() => classify(0n, context)).toThrow(RangeError);
    });
  });
});
