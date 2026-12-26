import { readFileSync } from "node:fs";

import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DivisorsService } from "./divisors.service";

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

describe(DivisorsService, () => {
  let service: DivisorsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(DivisorsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DivisorsService);

    expect(instance).toBeInstanceOf(DivisorsService);
  });

  const SEQUENCES = [
    {
      compute: (n: bigint) => BigInt(service.divisors(n).length),
      fixture: "a000005.txt",
      oeis: "A000005",
    },
    {
      compute: (n: bigint) => service.divisorSum(n),
      fixture: "a000203.txt",
      oeis: "A000203",
    },
    {
      compute: (n: bigint) => service.divisorSum(n) - n,
      fixture: "a001065.txt",
      oeis: "A001065",
    },
    {
      compute: (n: bigint) => service.divisorSum(n, "unitary"),
      fixture: "a034448.txt",
      oeis: "A034448",
    },
    {
      compute: (n: bigint) => service.divisorSum(n, "bi-unitary"),
      fixture: "a188999.txt",
      oeis: "A188999",
    },
    {
      compute: (n: bigint) => service.divisorSum(n, "infinitary"),
      fixture: "a049417.txt",
      oeis: "A049417",
    },
  ];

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

  describe("factorize", () => {
    it("maps each prime to its exponent", () => {
      expect(service.factorize(12n)).toStrictEqual(
        new Map([
          [2n, 2],
          [3n, 1],
        ]),
      );
    });

    it("is empty for 1", () => {
      expect(service.factorize(1n)).toStrictEqual(new Map());
    });

    it("maps the three primes of 2^53 - 1, the largest safe Number", () => {
      expect(service.factorize(9_007_199_254_740_991n)).toStrictEqual(
        new Map([
          [6361n, 1],
          [69431n, 1],
          [20394401n, 1],
        ]),
      );
    });

    it("maps the single prime 2 to 60 for 2^60, past the safe range", () => {
      expect(service.factorize(1_152_921_504_606_846_976n)).toStrictEqual(
        new Map([[2n, 60]]),
      );
    });

    it("maps 2^6 * 5^6 * 10000000019 past the safe range, keeping the prime left over after trial division", () => {
      expect(service.factorize(10_000_000_019_000_000n)).toStrictEqual(
        new Map([
          [2n, 6],
          [5n, 6],
          [10_000_000_019n, 1],
        ]),
      );
    });

    it("rejects values below 1", () => {
      expect(() => service.factorize(0n)).toThrow(RangeError);
      expect(() => service.factorize(-4n)).toThrow(RangeError);
    });
  });

  describe("divisors", () => {
    it("lists ordinary divisors in ascending order", () => {
      expect(service.divisors(12n)).toStrictEqual([1n, 2n, 3n, 4n, 6n, 12n]);
    });

    it("lists unitary divisors", () => {
      expect(service.divisors(12n, "unitary")).toStrictEqual([1n, 3n, 4n, 12n]);
    });

    it("omits the square root exponent of a prime square for bi-unitary divisors", () => {
      expect(service.divisors(4n, "bi-unitary")).toStrictEqual([1n, 4n]);
    });

    it("keeps exponents whose binary digits lie within the prime's exponent for infinitary divisors", () => {
      expect(service.divisors(4n, "infinitary")).toStrictEqual([1n, 4n]);
    });

    it("rejects values below 1", () => {
      expect(() => service.divisors(0n)).toThrow(RangeError);
    });
  });

  describe("divisorSum", () => {
    it("sums the ordinary divisors of 12", () => {
      expect(service.divisorSum(12n)).toBe(28n);
    });

    it("sums the unitary divisors of 12", () => {
      expect(service.divisorSum(12n, "unitary")).toBe(20n);
    });

    it("sums the ordinary divisors of 2^6 * 5^6 * 10000000019 past the safe range", () => {
      // sigma = sigma(2^6) * sigma(5^6) * (p + 1) = 127 * 19531 * 10000000020.
      expect(service.divisorSum(10_000_000_019_000_000n)).toBe(
        24_804_370_049_608_740n,
      );
    });

    it("rejects values below 1", () => {
      expect(() => service.divisorSum(0n)).toThrow(RangeError);
    });
  });
});
