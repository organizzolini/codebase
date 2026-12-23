import { describe, expect, it } from "vitest";

import {
  aliquotSum,
  divisors,
  divisorSum,
} from "../divisors/divisors.utilities";

import {
  divisorSieve,
  reachedAliquotSums,
  semiPerfectNumbers,
} from "./sieves.utilities";

/** The flags found by computing s(m) for every m below the square of max + 1. */
function bruteForce(maximum: number): Uint8Array {
  const reached = new Uint8Array(maximum + 2);
  // s(m) > sqrt(m) for composite m, and s(p) = 1, so no larger m adds a value.
  for (let m = 1; m < (maximum + 1) ** 2; m++) {
    const s = Number(aliquotSum(BigInt(m)));
    if (s >= 1 && s <= maximum + 1) reached[s] = 1;
  }

  return reached;
}

/** Whether some distinct proper divisors of n sum to n, by listing every sum. */
function isSemiPerfect(n: number): boolean {
  let sums = new Set([0]);
  for (const divisor of divisors(BigInt(n)).slice(0, -1).map(Number)) {
    sums = new Set([...sums, ...[...sums].map((sum) => sum + divisor)]);
  }

  return sums.has(n);
}

describe("sieves", () => {
  describe(reachedAliquotSums, () => {
    it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 24, 25, 200])(
      "matches a brute-force s(m) table at max = %d",
      (maximum) => {
        const reached = reachedAliquotSums(divisorSieve(maximum + 1));

        expect(reached).toStrictEqual(bruteForce(maximum));
      },
    );
  });

  describe(divisorSieve, () => {
    it("builds the tables of 1 alone", () => {
      const sieve = divisorSieve(1);

      expect([sieve.sigma[1], sieve.divisorCount[1]]).toStrictEqual([1, 1]);
    });
  });

  describe(semiPerfectNumbers, () => {
    it("flags the n some distinct proper divisors sum to, up to 1000", () => {
      const flags = semiPerfectNumbers(divisorSieve(1000));
      const abundantOrPerfect = Array.from(
        { length: 1000 },
        (_, index) => index + 1,
      ).filter((n) => divisorSum(BigInt(n)) >= BigInt(2 * n));

      expect([...flags.keys()].filter((n) => flags[n] === 1)).toStrictEqual(
        abundantOrPerfect.filter((n) => isSemiPerfect(n)),
      );
    });
  });
});
