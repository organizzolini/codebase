import { FRIENDLINESS_KNOWN_RESULTS } from "./friendliness-known-results.constants";
import { ABUNDANCY_COUNTS } from "./friendliness.constants";

import type { RangeContext } from "../classify/classify.types";
import type { Friendliness } from "./friendliness.types";

// 🌎 Public Functions

/** Friendliness the range's tables prove, ignoring known results. Throws a RangeError outside 1 to max. */
export function computeFriendliness(
  n: bigint,
  range: RangeContext,
): Friendliness {
  assertInRange(n, range.max);
  const value = Number(n);
  const sigma = valueAt(range.sigma, value);
  if (gcd(value, sigma) === 1) return "solitary";

  const sharing = abundancyCountsOf(range).get(abundancyKey(sigma, value)) ?? 0;
  return sharing >= 2 ? "friendly" : "unknown";
}

/** Friendliness of n, with its known result when one exists. Throws a RangeError outside 1 to max. */
export function friendliness(n: bigint, range: RangeContext): Friendliness {
  assertInRange(n, range.max);
  const known = FRIENDLINESS_KNOWN_RESULTS.find((entry) => entry.value === n);
  return known?.known ?? computeFriendliness(n, range);
}

// 🔏 Private Functions

/** Counts the m in 1 to max for each reduced abundancy, once per range. */
function abundancyCountsOf(range: RangeContext): Map<string, number> {
  const cached = ABUNDANCY_COUNTS.get(range);
  if (cached !== undefined) return cached;

  const counts = new Map<string, number>();
  for (let m = 1; m <= range.max; m++) {
    const key = abundancyKey(valueAt(range.sigma, m), m);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  ABUNDANCY_COUNTS.set(range, counts);
  return counts;
}

/** The reduced fraction sigma / m, so equal abundancy values share a key. */
function abundancyKey(sigma: number, m: number): string {
  const divisor = gcd(sigma, m);
  return `${sigma / divisor}/${m / divisor}`;
}

/** Throws a RangeError unless n is from 1 to maximum. */
function assertInRange(n: bigint, maximum: number): void {
  if (n < 1n || n > BigInt(maximum)) {
    throw new RangeError(`expected n from 1 to ${maximum}, got ${n}`);
  }
}

/** The greatest common divisor of two positive integers. */
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** The entry at index of a table that every caller keeps in range. */
function valueAt(table: ArrayLike<number>, index: number): number {
  const entry = table[index];
  if (entry === undefined) {
    throw new RangeError(`index ${index} is outside the table`);
  }

  return entry;
}
