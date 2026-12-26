import { Injectable } from "@nestjs/common";

import { DivisorsService } from "../divisors/divisors.service";

import type { DivisorSieve } from "./sieves.types";

/**
 * Sieves the tables a range of numbers is classified from.
 */
@Injectable()
export class SievesService {
  // 🏗 Dependency Injection

  constructor(private readonly divisorsService: DivisorsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Adds to a bitset of sums each of those sums plus shift. */
  private addShifted(sums: Uint32Array, shift: number): void {
    const words = Math.floor(shift / 32);
    const bits = shift % 32;
    // Downward, so each word is read before this pass changes it.
    for (let index = sums.length - 1; index >= words; index--) {
      let shifted = this.valueAt(sums, index - words) << bits;
      if (bits > 0 && index > words) {
        shifted |= this.valueAt(sums, index - words - 1) >>> (32 - bits);
      }
      sums[index] = this.valueAt(sums, index) | shifted;
    }
  }

  /** Fills n's entry in each table from the entry of n without its smallest prime. */
  private fillEntry(sieve: DivisorSieve, n: number): void {
    const prime = this.valueAt(sieve.smallestPrime, n);
    let rest = n;
    let exponent = 0;
    let power = 1;
    let sum = 1;
    while (rest % prime === 0) {
      rest /= prime;
      exponent++;
      power *= prime;
      sum += power;
    }

    sieve.divisorCount[n] =
      this.valueAt(sieve.divisorCount, rest) * (exponent + 1);
    sieve.sigma[n] = this.valueAt(sieve.sigma, rest) * sum;
    sieve.unitarySigma[n] =
      this.valueAt(sieve.unitarySigma, rest) * (1 + power);
    // Bi-unitary divisors leave out the middle power of an even exponent.
    const middle = exponent % 2 === 0 ? prime ** (exponent / 2) : 0;
    sieve.biUnitarySigma[n] =
      this.valueAt(sieve.biUnitarySigma, rest) * (sum - middle);
    sieve.infinitarySigma[n] =
      this.valueAt(sieve.infinitarySigma, rest) *
      this.infinitaryTerm(prime, exponent);
  }

  /** The infinitary sum of prime^exponent: 1 + prime^b for each binary digit b of the exponent. */
  private infinitaryTerm(prime: number, exponent: number): number {
    let term = 1;
    let power = prime;
    for (let left = exponent; left > 0; left = Math.floor(left / 2)) {
      if (left % 2 === 1) term *= 1 + power;
      power *= power;
    }

    return term;
  }

  /** Whether distinct proper divisors of n sum to target, by a bitset of the sums up to it. */
  private isDivisorSubsetSum(n: number, target: number): boolean {
    const sums = new Uint32Array(Math.floor(target / 32) + 1);
    sums[0] = 1;
    const word = Math.floor(target / 32);
    const isReached = (): boolean =>
      ((this.valueAt(sums, word) >>> (target % 32)) & 1) === 1;

    for (const divisor of this.divisorsService
      .divisors(BigInt(n))
      .slice(0, -1)
      .map(Number)) {
      if (isReached() || divisor > target) break;
      this.addShifted(sums, divisor);
    }

    return isReached();
  }

  /** The smallest prime factor of each n from 2 to limit, indexed by n. */
  private smallestPrimeFactors(limit: number): Int32Array {
    const smallest = new Int32Array(limit + 1);
    for (let prime = 2; prime <= limit; prime++) {
      if (smallest[prime] !== 0) continue;
      for (let multiple = prime; multiple <= limit; multiple += prime) {
        if (smallest[multiple] === 0) smallest[multiple] = prime;
      }
    }

    return smallest;
  }

  /** sigma(root * root), from the factorization of root. */
  private squareDivisorSum(root: number, smallestPrime: Int32Array): number {
    let sum = 1;
    let rest = root;
    while (rest > 1) {
      const prime = this.valueAt(smallestPrime, rest);
      let term = 1;
      while (rest % prime === 0) {
        rest /= prime;
        term = term * prime * prime + prime + 1;
      }
      sum *= term;
    }

    return sum;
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

  /** The divisor tables up to limit, each n built from n without its smallest prime. */
  public divisorSieve(limit: number): DivisorSieve {
    const sieve: DivisorSieve = {
      biUnitarySigma: new Int32Array(limit + 1),
      divisorCount: new Int32Array(limit + 1),
      infinitarySigma: new Int32Array(limit + 1),
      sigma: new Int32Array(limit + 1),
      smallestPrime: this.smallestPrimeFactors(limit),
      unitarySigma: new Int32Array(limit + 1),
    };
    sieve.biUnitarySigma[1] = 1;
    sieve.divisorCount[1] = 1;
    sieve.infinitarySigma[1] = 1;
    sieve.sigma[1] = 1;
    sieve.unitarySigma[1] = 1;
    for (let n = 2; n <= limit; n++) this.fillEntry(sieve, n);

    return sieve;
  }

  /** sigma(n) by trial division, exact while `primes` reach the square root of n. */
  public divisorSumByPrimes(n: number, primes: Int32Array): number {
    let rest = n;
    let sum = 1;
    for (const prime of primes) {
      if (prime * prime > rest) break;
      if (rest % prime !== 0) continue;
      let term = 1;
      do {
        rest /= prime;
        term = term * prime + 1;
      } while (rest % prime === 0);
      sum *= term;
    }

    return rest > 1 ? sum * (rest + 1) : sum;
  }

  /** The distinct primes dividing n, ascending. */
  public primeDivisors(n: number, smallestPrime: Int32Array): number[] {
    const primes: number[] = [];
    let rest = n;
    while (rest > 1) {
      const prime = this.valueAt(smallestPrime, rest);
      primes.push(prime);
      while (rest % prime === 0) rest /= prime;
    }

    return primes;
  }

  /** The primes up to limit, ascending. */
  public primesUpTo(limit: number): Int32Array {
    return this.smallestPrimeFactors(limit).filter(
      (factor, n) => n > 1 && factor === n,
    );
  }

  /** Flags each value some s(m) takes, up to the sieve's limit. */
  public reachedAliquotSums(sieve: DivisorSieve): Uint8Array {
    const largest = sieve.sigma.length - 1;
    const reached = new Uint8Array(largest + 1);
    const mark = (value: number): void => {
      if (value <= largest) reached[value] = 1;
    };

    // Each even number from 8 is a sum of two distinct primes: stronger than Goldbach's conjecture, but checked far past this range. So an odd v from 9 is 1 + p + q = s(p * q). s(2), s(4), s(8) give 1, 3, 7; nothing gives 5.
    for (let odd = 1; odd <= largest; odd += 2) {
      if (odd !== 5) mark(odd);
    }

    // An even s(m) needs an even m or an odd square. An even m has s(m) >= m / 2, and m = k * k with k > 1 has s(m) > k, so these loops reach every even value.
    for (let odd = 1; odd <= largest; odd += 2) {
      for (let power = 2; power * odd <= 2 * largest; power *= 2) {
        mark(this.valueAt(sieve.sigma, odd) * (2 * power - 1) - power * odd);
      }
    }
    for (let odd = 3; odd <= largest; odd += 2) {
      mark(this.squareDivisorSum(odd, sieve.smallestPrime) - odd * odd);
    }

    return reached;
  }

  /** Flags each n that some of its distinct proper divisors sum to. */
  public semiPerfectNumbers(sieve: DivisorSieve): Uint8Array {
    const flags = new Uint8Array(sieve.sigma.length);
    for (let n = 2; n < flags.length; n++) {
      // A multiple of a semi-perfect number is semi-perfect: scale its divisors.
      const inherits = this.primeDivisors(n, sieve.smallestPrime).some(
        (prime) => flags[n / prime] === 1,
      );
      // The divisors left out of a sum to n themselves sum to sigma(n) - 2n.
      const excess = this.valueAt(sieve.sigma, n) - 2 * n;
      if (inherits || (excess >= 0 && this.isDivisorSubsetSum(n, excess))) {
        flags[n] = 1;
      }
    }

    return flags;
  }
}
