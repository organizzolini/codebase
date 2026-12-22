import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  abundancy,
  aliquotSum,
  divisorCount,
  divisors,
  divisorSum,
  factorize,
} from "./divisors.utilities";

/** Reads the OEIS terms for n = 1 onward from a fixture, skipping its header. */
function readTerms(fixture: string): bigint[] {
  return readFileSync(
    new URL(`../../../testing/fixtures/divisors/${fixture}`, import.meta.url),
    "utf8",
  )
    .split("\n")
    .filter((line) => line !== "" && !line.startsWith("#"))
    .flatMap((line) => line.split(" ").map(BigInt));
}

const LIMIT = 10_000n;

const SEQUENCES = [
  { compute: divisorCount, fixture: "a000005.txt", oeis: "A000005" },
  {
    compute: (n: bigint) => divisorSum(n),
    fixture: "a000203.txt",
    oeis: "A000203",
  },
  {
    compute: (n: bigint) => aliquotSum(n),
    fixture: "a001065.txt",
    oeis: "A001065",
  },
  {
    compute: (n: bigint) => divisorSum(n, "unitary"),
    fixture: "a034448.txt",
    oeis: "A034448",
  },
  {
    compute: (n: bigint) => divisorSum(n, "bi-unitary"),
    fixture: "a188999.txt",
    oeis: "A188999",
  },
  {
    compute: (n: bigint) => divisorSum(n, "infinitary"),
    fixture: "a049417.txt",
    oeis: "A049417",
  },
];

describe("divisors utilities", () => {
  describe("matches the OEIS fixtures for n = 1 to 10000", () => {
    it.each(SEQUENCES)("matches $oeis", ({ compute, fixture }) => {
      const terms = readTerms(fixture);

      expect(terms).toHaveLength(Number(LIMIT));

      const computed = Array.from({ length: Number(LIMIT) }, (_, index) =>
        compute(BigInt(index + 1)),
      );

      expect(computed).toStrictEqual(terms);
    });
  });

  describe(factorize, () => {
    it("maps each prime to its exponent", () => {
      expect(factorize(12n)).toStrictEqual(
        new Map([
          [2n, 2],
          [3n, 1],
        ]),
      );
    });

    it("is empty for 1", () => {
      expect(factorize(1n)).toStrictEqual(new Map());
    });

    it("maps the three primes of 2^53 - 1, the largest safe Number", () => {
      expect(factorize(9_007_199_254_740_991n)).toStrictEqual(
        new Map([
          [6361n, 1],
          [69431n, 1],
          [20394401n, 1],
        ]),
      );
    });

    it("maps the single prime 2 to 60 for 2^60, past the safe range", () => {
      expect(factorize(1_152_921_504_606_846_976n)).toStrictEqual(
        new Map([[2n, 60]]),
      );
    });

    it("maps 2^6 * 5^6 * 10000000019 past the safe range, keeping the prime left over after trial division", () => {
      expect(factorize(10_000_000_019_000_000n)).toStrictEqual(
        new Map([
          [2n, 6],
          [5n, 6],
          [10_000_000_019n, 1],
        ]),
      );
    });

    it("rejects values below 1", () => {
      expect(() => factorize(0n)).toThrow(RangeError);
      expect(() => factorize(-4n)).toThrow(RangeError);
    });
  });

  describe(divisors, () => {
    it("lists ordinary divisors in ascending order", () => {
      expect(divisors(12n)).toStrictEqual([1n, 2n, 3n, 4n, 6n, 12n]);
    });

    it("lists unitary divisors", () => {
      expect(divisors(12n, "unitary")).toStrictEqual([1n, 3n, 4n, 12n]);
    });

    it("omits the square root exponent of a prime square for bi-unitary divisors", () => {
      expect(divisors(4n, "bi-unitary")).toStrictEqual([1n, 4n]);
    });

    it("keeps exponents whose binary digits lie within the prime's exponent for infinitary divisors", () => {
      expect(divisors(4n, "infinitary")).toStrictEqual([1n, 4n]);
    });

    it("rejects values below 1", () => {
      expect(() => divisors(0n)).toThrow(RangeError);
    });
  });

  describe(divisorSum, () => {
    it("sums the ordinary divisors of 12", () => {
      expect(divisorSum(12n)).toBe(28n);
    });

    it("sums the unitary divisors of 12", () => {
      expect(divisorSum(12n, "unitary")).toBe(20n);
    });

    it("sums the ordinary divisors of 2^6 * 5^6 * 10000000019 past the safe range", () => {
      // sigma = sigma(2^6) * sigma(5^6) * (p + 1) = 127 * 19531 * 10000000020.
      expect(divisorSum(10_000_000_019_000_000n)).toBe(24_804_370_049_608_740n);
    });

    it("rejects values below 1", () => {
      expect(() => divisorSum(0n)).toThrow(RangeError);
    });
  });

  describe(divisorCount, () => {
    it("counts the ordinary divisors of 12", () => {
      expect(divisorCount(12n)).toBe(6n);
    });

    it("counts the divisors of 2^6 * 5^6 * 10000000019 as 7 * 7 * 2 past the safe range", () => {
      expect(divisorCount(10_000_000_019_000_000n)).toBe(98n);
    });

    it("rejects values below 1", () => {
      expect(() => divisorCount(0n)).toThrow(RangeError);
    });
  });

  describe(aliquotSum, () => {
    it("is the ordinary divisor sum less n", () => {
      expect(aliquotSum(12n)).toBe(16n);
    });

    it("rejects values below 1", () => {
      expect(() => aliquotSum(0n)).toThrow(RangeError);
    });
  });

  describe(abundancy, () => {
    it("reduces sigma(n) over n", () => {
      expect(abundancy(12n)).toStrictEqual({ denominator: 3n, numerator: 7n });
    });

    it("is 2 over 1 for the perfect 6", () => {
      expect(abundancy(6n)).toStrictEqual({ denominator: 1n, numerator: 2n });
    });

    it("rejects values below 1", () => {
      expect(() => abundancy(0n)).toThrow(RangeError);
    });
  });
});
