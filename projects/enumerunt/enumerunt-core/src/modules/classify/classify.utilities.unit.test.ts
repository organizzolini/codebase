import { describe, expect, it } from "vitest";

import { FIXTURE_TAGS, readValues } from "../../../testing/classify.fixtures";
import { aliquotSum, divisorCount } from "../divisors/divisors.utilities";

import {
  classify,
  createRangeContext,
  untouchableSearchBound,
} from "./classify.utilities";

import type { TagSlug } from "./classify.types";

const MAX = 1000;
const context = createRangeContext(MAX);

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

  describe("input range", () => {
    it("throws a RangeError for n above the context's max", () => {
      expect(() => classify(BigInt(MAX + 1), context)).toThrow(RangeError);
    });

    it("throws a RangeError for n below 1", () => {
      expect(() => classify(0n, context)).toThrow(RangeError);
    });
  });
});
