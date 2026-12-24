import {
  FRIENDLINESS_KNOWN_RESULTS,
  SORTED_ABUNDANCY_KEYS,
} from "./friendliness.constants";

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

  return isShared(abundancyKey(sigma, value, range.max), range)
    ? "friendly"
    : "unknown";
}

/** Friendliness of n, with its known result when one exists. Throws a RangeError outside 1 to max. */
export function friendliness(n: bigint, range: RangeContext): Friendliness {
  assertInRange(n, range.max);
  const known = FRIENDLINESS_KNOWN_RESULTS.find((entry) => entry.value === n);
  return known?.known ?? computeFriendliness(n, range);
}

// 🔏 Private Functions

/** The reduced fraction sigma / m as one exact number, equal for equal abundancy. */
function abundancyKey(sigma: number, m: number, maximum: number): number {
  const divisor = gcd(sigma, m);
  return (sigma / divisor) * (maximum + 1) + m / divisor;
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

/** Whether two or more m in 1 to max have this abundancy, by binary search. */
function isShared(key: number, range: RangeContext): boolean {
  const sorted = sortedKeysOf(range);
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (valueAt(sorted, middle) < key) low = middle + 1;
    else high = middle;
  }

  return sorted[low + 1] === key;
}

/** The keys of 1 to max in order, built once per range. */
function sortedKeysOf(range: RangeContext): Float64Array {
  const cached = SORTED_ABUNDANCY_KEYS.get(range);
  if (cached !== undefined) return cached;

  const sorted = new Float64Array(range.max);
  for (let m = 1; m <= range.max; m++) {
    sorted[m - 1] = abundancyKey(valueAt(range.sigma, m), m, range.max);
  }
  sorted.sort();
  SORTED_ABUNDANCY_KEYS.set(range, sorted);
  return sorted;
}

/** The entry at index of a table that every caller keeps in range. */
function valueAt(table: ArrayLike<number>, index: number): number {
  const entry = table[index];
  if (entry === undefined) {
    throw new RangeError(`index ${index} is outside the table`);
  }

  return entry;
}
