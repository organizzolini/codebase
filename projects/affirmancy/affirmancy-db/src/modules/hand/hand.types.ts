// 🏷️ Types

import type { SubjectSeed } from "../subject/subject.types";

/** A hand phalanx, as seeded; `finger` is the name of its finger. */
export interface HandPhalanxSeed extends SubjectSeed {
  readonly finger: string;
  /** Which phalanx of the finger, 1 to 3. */
  readonly position: number;
}

/** A hand region, as seeded; finger and planet may be null. */
export interface HandRegionSeed extends SubjectSeed {
  readonly finger: null | string;
  readonly planet: null | string;
}
