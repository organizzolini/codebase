import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DivisorsService } from "../divisors/divisors.service";

import { SievesService } from "./sieves.service";

const PROVIDERS = [DivisorsService];

const DIVISORS = new DivisorsService();

/** The flags found by computing s(m) for every m below the square of max + 1. */
function bruteForce(maximum: number): Uint8Array {
  const reached = new Uint8Array(maximum + 2);
  // s(m) > sqrt(m) for composite m, and s(p) = 1, so no larger m adds a value.
  for (let m = 1; m < (maximum + 1) ** 2; m++) {
    const s = Number(DIVISORS.divisorSum(BigInt(m))) - m;
    if (s >= 1 && s <= maximum + 1) reached[s] = 1;
  }

  return reached;
}

describe(SievesService, () => {
  let divisorsService: DivisorsService;
  let service: SievesService;

  beforeAll(async () => {
    ({ instance: divisorsService } = await buildTestingModule(DivisorsService));
    ({ instance: service } = await buildTestingModule(SievesService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SievesService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(SievesService);
  });

  /** Whether some distinct proper divisors of n sum to n, by listing every sum. */
  function isSemiPerfect(n: number): boolean {
    let sums = new Set([0]);
    for (const divisor of divisorsService
      .divisors(BigInt(n))
      .slice(0, -1)
      .map(Number)) {
      sums = new Set([...sums, ...[...sums].map((sum) => sum + divisor)]);
    }

    return sums.has(n);
  }

  describe("sieves", () => {
    describe("reachedAliquotSums", () => {
      it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 24, 25, 200])(
        "matches a brute-force s(m) table at max = %d",
        (maximum) => {
          const reached = service.reachedAliquotSums(
            service.divisorSieve(maximum + 1),
          );

          expect(reached).toStrictEqual(bruteForce(maximum));
        },
      );
    });

    describe("divisorSieve", () => {
      it("builds the tables of 1 alone", () => {
        const sieve = service.divisorSieve(1);

        expect([sieve.sigma[1], sieve.divisorCount[1]]).toStrictEqual([1, 1]);
      });
    });

    describe("semiPerfectNumbers", () => {
      it("flags the n some distinct proper divisors sum to, up to 1000", () => {
        const flags = service.semiPerfectNumbers(service.divisorSieve(1000));
        const abundantOrPerfect = Array.from(
          { length: 1000 },
          (_, index) => index + 1,
        ).filter((n) => divisorsService.divisorSum(BigInt(n)) >= BigInt(2 * n));

        expect([...flags.keys()].filter((n) => flags[n] === 1)).toStrictEqual(
          abundantOrPerfect.filter((n) => isSemiPerfect(n)),
        );
      });
    });

    describe("divisorSumByPrimes", () => {
      let primes: ReturnType<SievesService["primesUpTo"]>;
      beforeAll(() => {
        primes = service.primesUpTo(1_000_000);
      });

      it("lists the primes up to a limit", () => {
        expect([...service.primesUpTo(30)]).toStrictEqual([
          2, 3, 5, 7, 11, 13, 17, 19, 23, 29,
        ]);
      });

      it("matches the bigint divisor sum for small numbers and near 10^12", () => {
        // A product of two primes, a prime, a prime square and a power near the limit, then a spread.
        const values = [
          999_966_000_289,
          999_999_999_989,
          999_983 * 999_983,
          2 ** 39,
          10 ** 12,
          963_761_198_400,
          ...Array.from({ length: 500 }, (_, index) => index + 1),
          ...Array.from(
            { length: 200 },
            (_, index) => 10 ** 12 - index * 4_999_999,
          ),
        ];
        const wrong = values.filter(
          (n) =>
            BigInt(service.divisorSumByPrimes(n, primes)) !==
            divisorsService.divisorSum(BigInt(n)),
        );

        expect(wrong).toStrictEqual([]);
      });
    });
  });
});
