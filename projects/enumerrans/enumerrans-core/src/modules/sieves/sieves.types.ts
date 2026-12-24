// 🏷️ Types

/** Divisor tables for n = 1 to a limit, indexed by n. */
export interface DivisorSieve {
  /** The sum of the bi-unitary divisors of n. */
  readonly biUnitarySigma: Int32Array;
  /** d(n), the number of divisors of n. */
  readonly divisorCount: Int32Array;
  /** The sum of the infinitary divisors of n. */
  readonly infinitarySigma: Int32Array;
  /** sigma(n), the sum of the divisors of n. */
  readonly sigma: Int32Array;
  /** The smallest prime factor of n from 2. */
  readonly smallestPrime: Int32Array;
  /** The sum of the unitary divisors of n. */
  readonly unitarySigma: Int32Array;
}
