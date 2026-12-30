import { Injectable } from "@nestjs/common";

import { bodies } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";

import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectBodies } from "../../../../aspects.types";

/**
 * Shared helpers for aspect-edge graph queries used by compound-aspect services.
 */
@Injectable()
export class AspectGraphService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Order-insensitive identity of one edge: its aspect and its two bodies. */
  private edgeKey(edge: AspectBodies): string {
    const [first, second] = edge.bodies;

    return first <= second
      ? `${edge.aspect}\u001F${first}\u001F${second}`
      : `${edge.aspect}\u001F${second}\u001F${first}`;
  }

  // 🌎 Public Methods

  /**
   * Returns the bodies in the order `bodies` declares them, so a pattern found
   * from edges in any order is titled the same way.
   */
  canonicalBodyOrder(patternBodies: readonly Body[]): Body[] {
    return patternBodies.toSorted(
      (first, second) => bodies.indexOf(first) - bodies.indexOf(second),
    );
  }

  /**
   * Merges both registries, holding each edge once regardless of body order; an
   * edge in both would compose patterns twice.
   */
  unionAspectBodies(
    currentAspectBodies: AspectBodies[],
    previousAspectBodies: AspectBodies[],
  ): AspectBodies[] {
    const edgesByKey = new Map<string, AspectBodies>();
    for (const edge of [...currentAspectBodies, ...previousAspectBodies]) {
      const key = this.edgeKey(edge);
      if (!edgesByKey.has(key)) {
        edgesByKey.set(key, edge);
      }
    }
    return [...edgesByKey.values()];
  }
}
