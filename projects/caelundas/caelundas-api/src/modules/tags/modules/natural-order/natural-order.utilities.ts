import { NATURAL_COLLATOR } from "../../tags.constants";

import type { RankedName } from "./natural-order.types";

// 🌎 Public Functions

/**
 * Orders text a name at a time along a ' / ' path, digits as numbers, so a parent precedes its children.
 */
export function compareNaturalPaths(left: string, right: string): number {
  const leftNames = left.split(" / ");
  const rightNames = right.split(" / ");

  for (const [index, name] of leftNames.entries()) {
    const other = rightNames[index];

    if (other === undefined) {
      return 1;
    }

    const result = NATURAL_COLLATOR.compare(name, other);

    if (result !== 0) {
      return result;
    }
  }

  return leftNames.length === rightNames.length ? 0 : -1;
}

/**
 * Orders paths level by level, by `rank` then name with digits as numbers, so "Harmonic 2" precedes "Harmonic 10".
 */
export function compareRankedPaths(
  left: readonly RankedName[],
  right: readonly RankedName[],
): number {
  for (const [index, { name, rank }] of left.entries()) {
    const other = right[index];

    if (other === undefined) {
      return 1;
    }

    const result =
      rank - other.rank || NATURAL_COLLATOR.compare(name, other.name);

    if (result !== 0) {
      return result;
    }
  }

  return left.length === right.length ? 0 : -1;
}

/**
 * The order of two texts by code unit: negative, zero or positive.
 */
export function compareText(left: string, right: string): number {
  return Number(left > right) - Number(left < right);
}
