// 🏷️ Types

import type { SubjectSeed } from "../subject/subject.types";

/** A compound element's makeup, as seeded; every field is a name. */
export interface ElementCompositionSeed {
  /** The compound element. */
  readonly element: string;
  /** The primary element on the left of the operator. */
  readonly firstElement: string;
  /** The name of the element operator. */
  readonly operator: string;
  /** The primary element on the right of the operator. */
  readonly secondElement: string;
}

/**
 * An element, as seeded; each link is the name of the row it points to, or
 * null. The four primary elements state every link; a compound element states
 * only its festival season, if it has one.
 */
export interface ElementSeed extends SubjectSeed {
  readonly direction: null | string;
  readonly operator: null | string;
  readonly season: null | string;
  readonly timeOfDay: null | string;
  readonly world: null | string;
}

/** A gemstone, as seeded; the order is the birth month. */
export interface GemstoneSeed extends SubjectSeed {
  /** The name of the gemstone's color. */
  readonly color: string;
  /** The birth month, 1 to 12. */
  readonly month: number;
}
