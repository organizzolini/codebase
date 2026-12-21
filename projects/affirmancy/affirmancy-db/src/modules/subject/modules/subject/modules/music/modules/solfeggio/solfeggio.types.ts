// 🏷️ Types

import type { SubjectSeed } from "../../../../../../subject.types";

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
