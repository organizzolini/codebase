// 🏷️ Types

import type { SubjectSeed } from "../../../../../../subject.types";

/** A chakra, as seeded; links are row names. */
export interface ChakraSeed extends SubjectSeed {
  readonly color: string;
  readonly element: string;
  readonly petals: number;
  /** The name of the chakra's Solfeggio tone. */
  readonly solfeggio: string;
  /** The seed syllable, null for the Crown. */
  readonly syllable: null | string;
}
