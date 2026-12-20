// 🏷️ Types

import type { SubjectSeed } from "../../../../../../subject.types";

/** A hand phalanx, as seeded; `finger`, `planet` and `sign` are names. */
export interface HandPhalanxSeed extends SubjectSeed {
  readonly finger: string;
  readonly planet: string;
  /** Which phalanx, counted from the tip: 1 to 3. */
  readonly position: number;
  /** The modern correspondence; null for the thumb. */
  readonly sign: null | string;
}

/** A hand region, as seeded; finger and planet may be null. */
export interface HandRegionSeed extends SubjectSeed {
  readonly finger: null | string;
  readonly planet: null | string;
}
