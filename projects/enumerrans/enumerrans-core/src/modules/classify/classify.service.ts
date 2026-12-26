import { Injectable } from "@nestjs/common";

import { DivisorsService } from "../divisors/divisors.service";
import { SievesService } from "../sieves/sieves.service";

import { EULER_GAMMA, MAGNITUDE_TAGS } from "./classify.constants";

import type { RangeContext, TagSlug } from "./classify.types";

/**
 * Tags each number with what it is, from tables built once per range.
 */
@Injectable()
export class ClassifyService {
  // 🏗 Dependency Injection

  constructor(
    private readonly divisorsService: DivisorsService,
    private readonly sievesService: SievesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Abundance tags: deficient or perfect alone, else abundant with its refinements. */
  private abundanceTags(value: number, context: RangeContext): TagSlug[] {
    const sigma = this.valueAt(context.sigma, value);
    if (sigma < 2 * value) return ["deficient"];
    if (sigma === 2 * value) return ["perfect"];

    const tags: TagSlug[] = ["abundant"];
    // sigma(d) / d only grows with multiples, so the largest divisors decide.
    const isPrimitive = this.sievesService
      .primeDivisors(value, context.smallestPrime)
      .every(
        (prime) =>
          this.valueAt(context.sigma, value / prime) < (2 * value) / prime,
      );
    if (isPrimitive) tags.push("primitive-abundant");
    if (context.semiPerfect[value] !== 1) tags.push("weird");

    return tags;
  }

  /** Assertion of the range: every classify call rejects n outside 1..max. */
  private assertInRange(n: bigint, maximum: number): void {
    if (n < 1n || n > BigInt(maximum)) {
      throw new RangeError(`expected 1 <= n <= ${maximum}, got ${n}`);
    }
  }

  /** The colossally abundant candidate at epsilon, stopped as soon as it exceeds max. */
  private colossalAt(
    epsilon: number,
    primes: readonly number[],
    maximum: number,
  ): number {
    let n = 1;
    for (const prime of primes) {
      const exponent = this.colossalExponent(prime, epsilon);
      for (let index = 0; index < exponent && n <= maximum; index++) n *= prime;
      if (n > maximum) return n;
    }

    return n;
  }

  /** a_p(epsilon) = floor(log((p^(1+e) - 1) / (p^e - 1)) / log p) - 1, with expm1 for precision. */
  private colossalExponent(prime: number, epsilon: number): number {
    const logPrime = Math.log(prime);
    const powerMinusOne = Math.expm1(epsilon * logPrime);
    const ratio = (prime * powerMinusOne + prime - 1) / powerMinusOne;

    return Math.floor(Math.log(ratio) / logPrime) - 1;
  }

  /** Colossally abundant numbers up to max, from the Alaoglu-Erdos critical exponents. */
  private colossallyAbundantUpTo(maximum: number): Set<number> {
    const primes = this.primesUpTo(2 * maximum);
    const boundaries = [
      ...new Set(this.criticalEpsilons(primes, maximum)),
    ].toSorted((a, b) => b - a);

    const found = new Set<number>();
    for (let index = 0; index + 1 < boundaries.length; index++) {
      // Midpoints between critical values avoid ties, so each interval has one exponent vector.
      const epsilon =
        (this.valueAt(boundaries, index) +
          this.valueAt(boundaries, index + 1)) /
        2;
      const n = this.colossalAt(epsilon, primes, maximum);
      if (n >= 2 && n <= maximum) found.add(n);
    }

    return found;
  }

  /** The critical epsilons where an exponent changes, for exponents that can keep n <= max. */
  private criticalEpsilons(
    primes: readonly number[],
    maximum: number,
  ): number[] {
    const epsilons: number[] = [];
    for (const prime of primes) {
      let sum = 0;
      for (
        let index = 1, power = 1;
        power <= maximum;
        index++, power *= prime
      ) {
        sum += prime ** index;
        epsilons.push(Math.log1p(1 / sum) / Math.log(prime));
      }
    }

    return epsilons;
  }

  /** Tags read from the divisor sum sigma(n): abundance, perfection, identities and quasi-perfection. */
  private divisorSumTags(value: number, context: RangeContext): TagSlug[] {
    return [
      ...this.abundanceTags(value, context),
      ...this.perfectionTags(value, context),
      ...this.identityTags(value, context),
      ...this.quasiTags(value, context),
    ];
  }

  /** Highly composite: d(n) strictly above every smaller d(m). */
  private highlyCompositeUpTo(
    counts: Int32Array,
    maximum: number,
  ): Set<number> {
    const found = new Set<number>();
    let best = 0;
    for (let n = 1; n <= maximum; n++) {
      if (this.valueAt(counts, n) > best) {
        found.add(n);
        best = this.valueAt(counts, n);
      }
    }

    return found;
  }

  /** Tags for the identities: almost, quasi, harmonic, sublime and unitary perfect. */
  private identityTags(value: number, context: RangeContext): TagSlug[] {
    const sigma = this.valueAt(context.sigma, value);
    const counts = this.valueAt(context.divisorCount, value);
    const tags: TagSlug[] = [];
    if (sigma === 2 * value - 1) tags.push("almost-perfect");
    if (sigma === 2 * value + 1) tags.push("quasi-perfect");
    if ((value * counts) % sigma === 0) tags.push("harmonic");
    if (
      this.isPerfectNumber(counts, context) &&
      this.isPerfectNumber(sigma, context)
    ) {
      tags.push("sublime");
    }
    if (context.unitarySigma[value] === 2 * value) tags.push("unitary-perfect");
    if (context.biUnitarySigma[value] === 2 * value) {
      tags.push("bi-unitary-perfect");
    }
    if (context.infinitarySigma[value] === 2 * value) {
      tags.push("infinitary-perfect");
    }

    return tags;
  }

  /** Whether a number, in the tables or past them, has the divisor sum of a perfect one. */
  private isPerfectNumber(value: number, context: RangeContext): boolean {
    const sigma =
      context.sigma[value] ??
      Number(this.divisorsService.divisorSum(BigInt(value)));
    return sigma === 2 * value;
  }

  /** The magnitude tag of a number. Throws a RangeError above the largest range. */
  private magnitudeTag(value: number): TagSlug {
    const magnitude = MAGNITUDE_TAGS.find(([largest]) => value <= largest);
    if (magnitude === undefined) {
      throw new RangeError(`no magnitude holds ${value}`);
    }

    return magnitude[1];
  }

  /** Perfection tags: semi-perfect, near-perfect, the multiples of n and hemi-perfect. */
  private perfectionTags(value: number, context: RangeContext): TagSlug[] {
    const sigma = this.valueAt(context.sigma, value);
    const tags: TagSlug[] = [];
    if (context.semiPerfect[value] === 1) tags.push("semi-perfect");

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
  private primesUpTo(limit: number): number[] {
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
  private primeTags(value: number, context: RangeContext): TagSlug[] {
    if (value === 1) return ["unit"];
    if (this.valueAt(context.divisorCount, value) !== 2) return ["composite"];

    const big = BigInt(value);
    return (big & (big + 1n)) === 0n ? ["prime", "mersenne-prime"] : ["prime"];
  }

  /** Quasi tags: q(n) = sigma(n) - n - 1 sits above n when sigma(n) > 2n + 1, below it when under. */
  private quasiTags(value: number, context: RangeContext): TagSlug[] {
    const sigma = this.valueAt(context.sigma, value);
    const threshold = 2 * value + 1;
    if (sigma > threshold) return ["quasi-abundant"];

    return sigma < threshold ? ["quasi-deficient"] : [];
  }

  /** Record tags, read from the sets the context built once. */
  private recordTags(value: number, context: RangeContext): TagSlug[] {
    const tags: TagSlug[] = [];
    if (context.highlyComposite.has(value)) tags.push("highly-composite");
    if (context.superabundant.has(value)) tags.push("superabundant");
    if (context.colossallyAbundant.has(value)) {
      tags.push("colossally-abundant");
    }
    if (
      value >= 3 &&
      this.valueAt(context.sigma, value) >= this.robinBound(value)
    ) {
      tags.push("robin-violator");
    }

    return tags;
  }

  /** The right side of Robin's inequality, e^gamma * n * ln ln n. */
  private robinBound(value: number): number {
    return Math.exp(EULER_GAMMA) * value * Math.log(Math.log(value));
  }

  /** Tags that test membership in a table the context built once: records and untouchability. */
  private sequenceTags(value: number, context: RangeContext): TagSlug[] {
    return [
      ...this.recordTags(value, context),
      ...this.untouchabilityTags(value, context),
    ];
  }

  /** Superabundant: sigma(n)/n strictly above every smaller ratio, compared by cross-multiplying. */
  private superabundantUpTo(sigma: Int32Array, maximum: number): Set<number> {
    const found = new Set<number>([1]);
    let best = 1;
    for (let n = 2; n <= maximum; n++) {
      if (this.valueAt(sigma, n) * best > this.valueAt(sigma, best) * n) {
        found.add(n);
        best = n;
      }
    }

    return found;
  }

  /** Touchability tags, plain and quasi. Untouchable needs n >= 2; the quasi pair asks about n + 1. */
  private untouchabilityTags(value: number, context: RangeContext): TagSlug[] {
    return [
      value >= 2 && this.valueAt(context.reached, value) === 0
        ? "untouchable"
        : "touchable",
      this.valueAt(context.reached, value + 1) === 0
        ? "quasi-untouchable"
        : "quasi-touchable",
    ];
  }

  /** The entry at index of a table that every caller keeps in range. */
  private valueAt(table: ArrayLike<number>, index: number): number {
    const entry = table[index];
    if (entry === undefined) {
      throw new RangeError(`index ${index} is outside the table`);
    }

    return entry;
  }

  // 🌎 Public Methods

  /** Tags n carries, read from the tables. Throws a RangeError outside 1..max or above 1,000,000. */
  public classify(n: bigint, context: RangeContext): ReadonlySet<TagSlug> {
    this.assertInRange(n, context.max);
    const value = Number(n);

    return new Set<TagSlug>([
      this.magnitudeTag(value),
      ...this.primeTags(value, context),
      ...this.divisorSumTags(value, context),
      ...this.sequenceTags(value, context),
    ]);
  }

  /** Builds the tables for 1..max. */
  public createRangeContext(maximum: number): RangeContext {
    if (!Number.isSafeInteger(maximum) || maximum < 1) {
      throw new RangeError(`expected max >= 1, got ${maximum}`);
    }

    // The quasi tags of max read one past it.
    const sieve = this.sievesService.divisorSieve(maximum + 1);

    return {
      ...sieve,
      colossallyAbundant: this.colossallyAbundantUpTo(maximum),
      highlyComposite: this.highlyCompositeUpTo(sieve.divisorCount, maximum),
      max: maximum,
      reached: this.sievesService.reachedAliquotSums(sieve),
      semiPerfect: this.sievesService.semiPerfectNumbers(sieve),
      superabundant: this.superabundantUpTo(sieve.sigma, maximum),
    };
  }
}
