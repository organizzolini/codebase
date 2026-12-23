import {
  divisorCount,
  divisors,
  divisorSum,
} from "../divisors/divisors.utilities";

import { EULER_GAMMA, MAGNITUDE_TAGS } from "./classify.constants";

import type { RangeContext, SieveSegment, TagSlug } from "./classify.types";

// 🌎 Public Functions

/** Tags n carries, read from the tables. Throws a RangeError outside 1..max or above 1,000,000. */
export function classify(
  n: bigint,
  context: RangeContext,
): ReadonlySet<TagSlug> {
  assertInRange(n, context.max);
  const value = Number(n);
  const semiPerfect = isSemiPerfect(n, context);

  return new Set<TagSlug>([
    magnitudeTag(value),
    ...primeTags(value, context),
    ...divisorSumTags(n, context, semiPerfect),
    ...sequenceTags(value, context),
  ]);
}

/** Builds the tables for 1..max. The untouchable sieve dominates the cost. */
export function createRangeContext(maximum: number): RangeContext {
  if (!Number.isSafeInteger(maximum) || maximum < 1) {
    throw new RangeError(`expected max >= 1, got ${maximum}`);
  }

  const sigma = new Float64Array(maximum + 1);
  const aliquot = new Float64Array(maximum + 1);
  const counts = new Float64Array(maximum + 1);
  for (let n = 1; n <= maximum; n++) {
    const sum = divisorSum(BigInt(n));
    sigma[n] = Number(sum);
    aliquot[n] = Number(sum - BigInt(n));
    counts[n] = Number(divisorCount(BigInt(n)));
  }

  return {
    aliquot,
    colossallyAbundant: colossallyAbundantUpTo(maximum),
    divisorCount: counts,
    highlyComposite: highlyCompositeUpTo(counts, maximum),
    max: maximum,
    reached: reachedAliquotSums(maximum),
    sigma,
    superabundant: superabundantUpTo(sigma, maximum),
  };
}

/** The exclusive bound on m that decides s(m) = v for every v up to max + 1. */
export function untouchableSearchBound(maximum: number): number {
  return (maximum + 1) ** 2;
}

// 🔏 Private Functions

/** Abundance tags: deficient or perfect alone, else abundant with its refinements. */
function abundanceTags(
  n: bigint,
  context: RangeContext,
  semiPerfect: boolean,
): TagSlug[] {
  const value = Number(n);
  const sigma = valueAt(context.sigma, value);
  if (sigma < 2 * value) return ["deficient"];
  if (sigma === 2 * value) return ["perfect"];

  const tags: TagSlug[] = ["abundant"];
  if (properDivisors(n).every((d) => valueAt(context.sigma, d) < 2 * d)) {
    tags.push("primitive-abundant");
  }
  if (!semiPerfect) tags.push("weird");

  return tags;
}

/** Assertion of the range: every classify call rejects n outside 1..max. */
function assertInRange(n: bigint, maximum: number): void {
  if (n < 1n || n > BigInt(maximum)) {
    throw new RangeError(`expected 1 <= n <= ${maximum}, got ${n}`);
  }
}

/** The colossally abundant candidate at epsilon, stopped as soon as it exceeds max. */
function colossalAt(
  epsilon: number,
  primes: readonly number[],
  maximum: number,
): number {
  let n = 1;
  for (const prime of primes) {
    const exponent = colossalExponent(prime, epsilon);
    for (let index = 0; index < exponent && n <= maximum; index++) n *= prime;
    if (n > maximum) return n;
  }

  return n;
}

/** a_p(epsilon) = floor(log((p^(1+e) - 1) / (p^e - 1)) / log p) - 1, with expm1 for precision. */
function colossalExponent(prime: number, epsilon: number): number {
  const logPrime = Math.log(prime);
  const powerMinusOne = Math.expm1(epsilon * logPrime);
  const ratio = (prime * powerMinusOne + prime - 1) / powerMinusOne;

  return Math.floor(Math.log(ratio) / logPrime) - 1;
}

/** Colossally abundant numbers up to max, from the Alaoglu-Erdos critical exponents. */
function colossallyAbundantUpTo(maximum: number): Set<number> {
  const primes = primesUpTo(2 * maximum);
  const boundaries = [...new Set(criticalEpsilons(primes, maximum))].toSorted(
    (a, b) => b - a,
  );

  const found = new Set<number>();
  for (let index = 0; index + 1 < boundaries.length; index++) {
    // Midpoints between critical values avoid ties, so each interval has one exponent vector.
    const epsilon =
      (valueAt(boundaries, index) + valueAt(boundaries, index + 1)) / 2;
    const n = colossalAt(epsilon, primes, maximum);
    if (n >= 2 && n <= maximum) found.add(n);
  }

  return found;
}

/** The critical epsilons where an exponent changes, for exponents that can keep n <= max. */
function criticalEpsilons(
  primes: readonly number[],
  maximum: number,
): number[] {
  const epsilons: number[] = [];
  for (const prime of primes) {
    let sum = 0;
    for (let index = 1, power = 1; power <= maximum; index++, power *= prime) {
      sum += prime ** index;
      epsilons.push(Math.log1p(1 / sum) / Math.log(prime));
    }
  }

  return epsilons;
}

/** Tags read from the divisor sum sigma(n): abundance, perfection, identities and quasi-perfection. */
function divisorSumTags(
  n: bigint,
  context: RangeContext,
  semiPerfect: boolean,
): TagSlug[] {
  return [
    ...abundanceTags(n, context, semiPerfect),
    ...perfectionTags(n, context, semiPerfect),
    ...identityTags(n, context),
    ...quasiTags(n, context),
  ];
}

/** Highly composite: d(n) strictly above every smaller d(m). */
function highlyCompositeUpTo(
  counts: Float64Array,
  maximum: number,
): Set<number> {
  const found = new Set<number>();
  let best = 0;
  for (let n = 1; n <= maximum; n++) {
    if (valueAt(counts, n) > best) {
      found.add(n);
      best = valueAt(counts, n);
    }
  }

  return found;
}

/** Tags for the identities: almost, quasi, harmonic, sublime and unitary perfect. */
function identityTags(n: bigint, context: RangeContext): TagSlug[] {
  const value = Number(n);
  const sigma = valueAt(context.sigma, value);
  const counts = valueAt(context.divisorCount, value);
  const tags: TagSlug[] = [];
  if (sigma === 2 * value - 1) tags.push("almost-perfect");
  if (sigma === 2 * value + 1) tags.push("quasi-perfect");
  if ((value * counts) % sigma === 0) tags.push("harmonic");
  if (isPerfectNumber(counts) && isPerfectNumber(sigma)) tags.push("sublime");
  if (divisorSum(n, "unitary") === 2n * n) tags.push("unitary-perfect");
  if (divisorSum(n, "bi-unitary") === 2n * n) tags.push("bi-unitary-perfect");
  if (divisorSum(n, "infinitary") === 2n * n) tags.push("infinitary-perfect");

  return tags;
}

/** Whether n is perfect: its ordinary divisor sum is 2n. */
function isPerfectNumber(value: number): boolean {
  const big = BigInt(value);
  return divisorSum(big) === 2n * big;
}

/** Whether a subset of the proper divisors sums to n. A Uint8Array DP with early exit. */
function isSemiPerfect(n: bigint, context: RangeContext): boolean {
  const value = Number(n);
  if (valueAt(context.sigma, value) < 2 * value) return false;

  const reachable = new Uint8Array(value + 1);
  reachable[0] = 1;
  // Largest first, which reaches n in the fewest passes.
  for (const divisor of properDivisors(n).toReversed()) {
    for (let total = value; total >= divisor; total--) {
      if (valueAt(reachable, total - divisor) === 1) reachable[total] = 1;
    }
    if (valueAt(reachable, value) === 1) return true;
  }

  return false;
}

/** The magnitude tag of a number. Throws a RangeError above the largest range. */
function magnitudeTag(value: number): TagSlug {
  const magnitude = MAGNITUDE_TAGS.find(([largest]) => value <= largest);
  if (magnitude === undefined) {
    throw new RangeError(`no magnitude holds ${value}`);
  }

  return magnitude[1];
}

/** Flags each value some s(m) takes in a segment, where the leftover is one prime or 1. */
function markAliquotSums(segment: SieveSegment, reached: Uint8Array): void {
  const largest = reached.length - 1;
  for (let index = 0; index < segment.length; index++) {
    // A leftover above 1 is a prime above max, so s(m) is 1 or above max + 1: skip it.
    if (valueAt(segment.rest, index) > 1) continue;
    const aliquot = valueAt(segment.sigma, index) - (segment.low + index);
    if (aliquot >= 1 && aliquot <= largest) reached[aliquot] = 1;
  }
}

/** Perfection tags: semi-perfect, near-perfect, the multiples of n and hemi-perfect. */
function perfectionTags(
  n: bigint,
  context: RangeContext,
  semiPerfect: boolean,
): TagSlug[] {
  const value = Number(n);
  const sigma = valueAt(context.sigma, value);
  const tags: TagSlug[] = [];
  if (semiPerfect) tags.push("semi-perfect");

  const nearPerfectDivisor = sigma - 2 * value;
  if (
    nearPerfectDivisor >= 1 &&
    nearPerfectDivisor < value &&
    value % nearPerfectDivisor === 0
  ) {
    tags.push("near-perfect");
  }
  if (sigma % value === 0 && sigma / value >= 2) tags.push("multi-perfect");
  if (sigma === 3 * value) tags.push("tri-perfect");
  if (sigma === 4 * value) tags.push("quad-perfect");

  const doubled = 2 * sigma;
  const hemiRatio = doubled / value;
  if (doubled % value === 0 && hemiRatio >= 3 && hemiRatio % 2 === 1) {
    tags.push("hemi-perfect");
  }

  return tags;
}

/** Primes up to limit, by a sieve of Eratosthenes. */
function primesUpTo(limit: number): number[] {
  const composite = new Uint8Array(limit + 1);
  const primes: number[] = [];
  for (let candidate = 2; candidate <= limit; candidate++) {
    if (composite[candidate] === 1) continue;
    primes.push(candidate);
    for (
      let multiple = candidate * candidate;
      multiple <= limit;
      multiple += candidate
    ) {
      composite[multiple] = 1;
    }
  }

  return primes;
}

/** Prime tags: unit for 1, composite otherwise, and prime with Mersenne when value + 1 is a power of two. */
function primeTags(value: number, context: RangeContext): TagSlug[] {
  if (value === 1) return ["unit"];
  if (valueAt(context.divisorCount, value) !== 2) return ["composite"];

  const big = BigInt(value);
  return (big & (big + 1n)) === 0n ? ["prime", "mersenne-prime"] : ["prime"];
}

/** The proper divisors of n, ascending. divisors() lists n last, so it is dropped. */
function properDivisors(n: bigint): number[] {
  return divisors(n).slice(0, -1).map(Number);
}

/** Quasi tags: q(n) = sigma(n) - n - 1 sits above n when sigma(n) > 2n + 1, below it when under. */
function quasiTags(n: bigint, context: RangeContext): TagSlug[] {
  const value = Number(n);
  const sigma = valueAt(context.sigma, value);
  const threshold = 2 * value + 1;
  if (sigma > threshold) return ["quasi-abundant"];

  return sigma < threshold ? ["quasi-deficient"] : [];
}

/** The values some s(m) takes for m below the untouchable bound, up to max + 1. */
function reachedAliquotSums(maximum: number): Uint8Array {
  const bound = untouchableSearchBound(maximum);
  const reached = new Uint8Array(maximum + 2);
  // A composite m below (max + 1)^2 has a prime factor at most max, so primes up to max suffice.
  const primes = primesUpTo(maximum);
  const segmentSize = 2 ** 18;
  const rest = new Float64Array(segmentSize);
  const sigma = new Float64Array(segmentSize);

  for (let low = 1; low < bound; low += segmentSize) {
    const segment: SieveSegment = {
      length: Math.min(segmentSize, bound - low),
      low,
      rest,
      sigma,
    };
    sieveSegment(segment, primes);
    markAliquotSums(segment, reached);
  }

  return reached;
}

/** Record tags, read from the sets the context built once. */
function recordTags(value: number, context: RangeContext): TagSlug[] {
  const tags: TagSlug[] = [];
  if (context.highlyComposite.has(value)) tags.push("highly-composite");
  if (context.superabundant.has(value)) tags.push("superabundant");
  if (context.colossallyAbundant.has(value)) {
    tags.push("colossally-abundant");
  }
  if (value >= 3 && valueAt(context.sigma, value) >= robinBound(value)) {
    tags.push("robin-violator");
  }

  return tags;
}

/** The right side of Robin's inequality, e^gamma * n * ln ln n. */
function robinBound(value: number): number {
  return Math.exp(EULER_GAMMA) * value * Math.log(Math.log(value));
}

/** Tags that test membership in a table the context built once: records and untouchability. */
function sequenceTags(value: number, context: RangeContext): TagSlug[] {
  return [...recordTags(value, context), ...untouchabilityTags(value, context)];
}

/** Fills the segment's rest and sigma: each m divided by its prime powers, sigma multiplied. */
function sieveSegment(segment: SieveSegment, primes: readonly number[]): void {
  for (let index = 0; index < segment.length; index++) {
    segment.rest[index] = segment.low + index;
    segment.sigma[index] = 1;
  }
  for (const prime of primes) {
    const first = Math.ceil(segment.low / prime) * prime;
    for (
      let multiple = first;
      multiple < segment.low + segment.length;
      multiple += prime
    ) {
      const index = multiple - segment.low;
      let remaining = valueAt(segment.rest, index);
      let term = 1;
      let power = 1;
      do {
        remaining /= prime;
        power *= prime;
        term += power;
      } while (remaining % prime === 0);
      segment.rest[index] = remaining;
      segment.sigma[index] = valueAt(segment.sigma, index) * term;
    }
  }
}

/** Superabundant: sigma(n)/n strictly above every smaller ratio, compared by cross-multiplying. */
function superabundantUpTo(sigma: Float64Array, maximum: number): Set<number> {
  const found = new Set<number>([1]);
  let best = 1;
  for (let n = 2; n <= maximum; n++) {
    if (valueAt(sigma, n) * best > valueAt(sigma, best) * n) {
      found.add(n);
      best = n;
    }
  }

  return found;
}

/** Touchability tags, plain and quasi. Untouchable needs n >= 2; the quasi pair asks about n + 1. */
function untouchabilityTags(value: number, context: RangeContext): TagSlug[] {
  return [
    value >= 2 && valueAt(context.reached, value) === 0
      ? "untouchable"
      : "touchable",
    valueAt(context.reached, value + 1) === 0
      ? "quasi-untouchable"
      : "quasi-touchable",
  ];
}

/** The entry at index of a table that every caller keeps in range. */
function valueAt(table: ArrayLike<number>, index: number): number {
  const entry = table[index];
  if (entry === undefined) {
    throw new RangeError(`index ${index} is outside the table`);
  }

  return entry;
}
