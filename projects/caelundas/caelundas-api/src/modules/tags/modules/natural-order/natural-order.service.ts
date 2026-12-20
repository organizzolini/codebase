import { Injectable } from "@nestjs/common";

import { NATURAL_COLLATOR, PATH_SEPARATOR } from "../../tags.constants";

import type { RankedName } from "./natural-order.types";

/**
 * Orders tag paths: a parent before its children, siblings by rank, digits as numbers.
 */
@Injectable()
export class NaturalOrderService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Orders text a name at a time along a ' / ' path, digits as numbers, so a parent precedes its children.
   */
  public compareNaturalPaths(left: string, right: string): number {
    const leftNames = left.split(PATH_SEPARATOR);
    const rightNames = right.split(PATH_SEPARATOR);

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
  public compareRankedPaths(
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
  public compareText(left: string, right: string): number {
    return Number(left > right) - Number(left < right);
  }

  /**
   * Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
   */
  public toRankedLevels(rankPath: string): RankedName[] {
    return rankPath
      .split(PATH_SEPARATOR)
      .slice(1)
      .map((level) => {
        const colon = level.indexOf(":");

        return {
          name: level.slice(colon + 1),
          rank: Number(level.slice(0, colon)),
        };
      });
  }
}
