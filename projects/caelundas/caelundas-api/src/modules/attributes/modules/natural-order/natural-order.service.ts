import { Injectable } from "@nestjs/common";

import { NATURAL_COLLATOR, PATH_SEPARATOR } from "../../attributes.constants";

/**
 * Orders attributes: siblings by rank, digits as numbers, and a parent's path before its children's.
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
   * Orders text a slug at a time along a `_` path, digits as numbers, so a parent precedes its children.
   */
  public compareNaturalPaths(left: string, right: string): number {
    const leftSlugs = left.split(PATH_SEPARATOR);
    const rightSlugs = right.split(PATH_SEPARATOR);

    for (const [index, slug] of leftSlugs.entries()) {
      const other = rightSlugs[index];

      if (other === undefined) {
        return 1;
      }

      const result = NATURAL_COLLATOR.compare(slug, other);

      if (result !== 0) {
        return result;
      }
    }

    return leftSlugs.length === rightSlugs.length ? 0 : -1;
  }

  /**
   * Orders siblings by `rank` then slug with digits as numbers, so "harmonic-2" precedes "harmonic-10".
   */
  public compareRanked(
    left: Readonly<{ rank: number; slug: string }>,
    right: Readonly<{ rank: number; slug: string }>,
  ): number {
    return (
      left.rank - right.rank || NATURAL_COLLATOR.compare(left.slug, right.slug)
    );
  }

  /**
   * The order of two texts by code unit: negative, zero or positive.
   */
  public compareText(left: string, right: string): number {
    return Number(left > right) - Number(left < right);
  }
}
