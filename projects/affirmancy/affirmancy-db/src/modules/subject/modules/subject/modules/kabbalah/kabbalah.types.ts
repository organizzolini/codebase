// 🏷️ Types

import type { SubjectSeed } from "../../../../subject.types";

/** What a Hebrew letter class's letters govern. */
export type GovernedKind = "element" | "planet" | "sign";

/** A Hebrew letter, as seeded; exactly one link is set. */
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

/** A Sefirah, as seeded; links are row names. */
export interface SefirahSeed extends SubjectSeed {
  readonly chakra: string;
  readonly color: string;
  readonly hebrewName: string;
  readonly latinName: string;
  readonly world: string;
}
