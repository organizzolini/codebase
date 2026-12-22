import type { DivisorVariant } from "./divisors.types";

// 🌎 Public Functions

/** sigma(n) over n, reduced to lowest terms. Throws a RangeError for n < 1. */
export function abundancy(n: bigint): {
  denominator: bigint;
  numerator: bigint;
} {
  const sigma = divisorSum(n);
  const common = gcd(sigma, n);

  return { denominator: n / common, numerator: sigma / common };
}

/** The variant's divisor sum less n: s(n) for ordinary. Throws a RangeError for n < 1. */
export function aliquotSum(
  n: bigint,
  variant: DivisorVariant = "ordinary",
): bigint {
  return divisorSum(n, variant) - n;
}

/** Number of the variant's divisors of n: d(n) for ordinary. Throws a RangeError for n < 1. */
export function divisorCount(
  n: bigint,
  variant: DivisorVariant = "ordinary",
): bigint {
  let count = 1n;
  for (const [, exponent] of factorize(n)) {
    count *= BigInt(allowedExponents(variant, exponent).length);
  }

  return count;
}

/** The divisors of n for a variant, ascending. Throws a RangeError for n < 1. */
export function divisors(
  n: bigint,
  variant: DivisorVariant = "ordinary",
): bigint[] {
  let list = [1n];
  for (const [prime, exponent] of factorize(n)) {
    const powers = allowedExponents(variant, exponent).map(
      (power) => prime ** BigInt(power),
    );
    list = list.flatMap((divisor) => powers.map((power) => divisor * power));
  }

  // Divisors are distinct, so the order never ties.
  return list.toSorted((a, b) => (a < b ? -1 : 1));
}

/** Sum of the variant's divisors of n: sigma(n) for ordinary. Throws a RangeError for n < 1. */
export function divisorSum(
  n: bigint,
  variant: DivisorVariant = "ordinary",
): bigint {
  let sum = 1n;
  for (const [prime, exponent] of factorize(n)) {
    sum *= allowedExponents(variant, exponent).reduce(
      (total, power) => total + prime ** BigInt(power),
      0n,
    );
  }

  return sum;
}

/** Prime exponents of n, by trial division up to its square root. Throws a RangeError for n < 1. */
export function factorize(n: bigint): ReadonlyMap<bigint, number> {
  assertPositive(n);
  // Number trial division is exact below 2^53 and far faster; bigint covers the rest.
  if (n <= BigInt(Number.MAX_SAFE_INTEGER)) return factorizeNumber(Number(n));

  const factors = new Map<bigint, number>();
  let rest = n;
  for (let prime = 2n; prime * prime <= rest; prime++) {
    while (rest % prime === 0n) {
      rest /= prime;
      factors.set(prime, (factors.get(prime) ?? 0) + 1);
    }
  }
  if (rest > 1n) factors.set(rest, 1);

  return factors;
}

// 🔏 Private Functions

/** Exponents of one prime, from 0 to its exponent a, that a variant keeps. */
function allowedExponents(variant: DivisorVariant, a: number): number[] {
  const all = Array.from({ length: a + 1 }, (_, exponent) => exponent);
  switch (variant) {
    case "bi-unitary": {
      // OEIS A188999: for an even exponent a, exclude a/2.
      return all.filter((exponent) => a % 2 !== 0 || exponent !== a / 2);
    }
    case "infinitary": {
      return all.filter((exponent) => (a & exponent) === exponent);
    }
    case "ordinary": {
      return all;
    }
    case "unitary": {
      return [0, a];
    }
    default: {
      return unreachableVariant(variant);
    }
  }
}

/** Rejects n below 1, which has no prime factorization to walk. */
function assertPositive(n: bigint): void {
  if (n < 1n) throw new RangeError(`expected n >= 1, got ${n}`);
}

/** Prime exponents of a Number below 2^53, by trial division by 2, 3, then 6k ± 1. */
function factorizeNumber(value: number): Map<bigint, number> {
  const factors = new Map<bigint, number>();
  let rest = value;
  const divideOut = (prime: number): void => {
    while (rest % prime === 0) {
      rest /= prime;
      const key = BigInt(prime);
      factors.set(key, (factors.get(key) ?? 0) + 1);
    }
  };

  divideOut(2);
  divideOut(3);
  for (let index = 5; index * index <= rest; index += 6) {
    divideOut(index);
    divideOut(index + 2);
  }
  if (rest > 1) factors.set(BigInt(rest), 1);

  return factors;
}

/** Greatest common divisor of two positive values. */
function gcd(a: bigint, b: bigint): bigint {
  return b === 0n ? a : gcd(b, a % b);
}

/** Fails at runtime for a variant the type check should have rejected. */
function unreachableVariant(variant: never): never {
  throw new TypeError(`unknown divisor variant: ${String(variant)}`);
}
