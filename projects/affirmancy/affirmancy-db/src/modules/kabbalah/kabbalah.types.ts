// 🏷️ Types

import type { SubjectSeed } from "../subject/subject.types";

/** A chakra, as seeded; each link is the name of the row it points to. */
export interface ChakraSeed extends SubjectSeed {
  readonly color: string;
  readonly element: string;
  readonly petals: number;
  /** The name of the chakra's Solfeggio tone. */
  readonly solfeggio: string;
  /** The seed syllable, null for the Crown. */
  readonly syllable: null | string;
}

/** What a Hebrew letter class's letters govern. */
export type GovernedKind = "element" | "planet" | "sign";

/**
 * A Hebrew letter, as seeded; each link is the name of the row it points to.
 * Exactly one of `element`, `planet` and `sign` is set, the one its class
 * governs.
 */
export interface HebrewLetterSeed extends SubjectSeed {
  readonly element: null | string;
  readonly firstSefirah: string;
  /** The name of the letter's class: Mother, Double or Simple. */
  readonly letterClass: string;
  /** The number of the letter's path on the Tree of Life, 11 to 32. */
  readonly pathNumber: number;
  readonly planet: null | string;
  readonly secondSefirah: string;
  readonly sign: null | string;
}

/** A rune, as seeded; `symbol` is the glyph. */
export interface RuneSeed extends SubjectSeed {
  /** The name of the rune's aett. */
  readonly aett: string;
  readonly letter: string;
}

/** A Sefirah, as seeded; each link is the name of the row it points to. */
export interface SefirahSeed extends SubjectSeed {
  readonly chakra: string;
  readonly color: string;
  readonly hebrewName: string;
  readonly latinName: string;
  readonly world: string;
}

/** A Solfeggio tone, as seeded. */
export interface SolfeggioSeed extends SubjectSeed {
  readonly intervalEmoji: string;
  readonly intervalName: string;
  readonly modeName: string;
  readonly pitch: string;
  readonly ratioDenominator: number;
  readonly ratioNumerator: number;
  readonly tonalFunction: string;
}
