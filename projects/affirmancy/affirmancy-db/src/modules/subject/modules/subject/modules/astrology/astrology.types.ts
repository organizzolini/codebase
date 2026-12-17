// 🏷️ Types

import type { SubjectSeed } from "../../../../subject.types";

/** An aspect, as seeded; angle and fraction describe one arc. */
export interface AstrologyAspectSeed extends SubjectSeed {
  /** The angle between the two points, in degrees. */
  readonly angle: number;
  /** The name of the aspect class, `Major` or `Minor`. */
  readonly aspectClass: string;
  readonly fractionDenominator: number;
  readonly fractionNumerator: number;
}

/** A planet, as seeded; its metal is named, or null. */
export interface AstrologyPlanetSeed extends SubjectSeed {
  readonly metal: null | string;
}

/** An astrology sign decan, as seeded; its links are row names. */
export interface AstrologySignDecanSeed extends SubjectSeed {
  /** The name of the decan, such as First Decan. */
  readonly astrologyDecan: string;
  readonly planet: string;
  readonly sign: string;
}

/** A sign, as seeded; each link is a row name or null. */
export interface AstrologySignSeed extends SubjectSeed {
  readonly detrimentPlanet: null | string;
  readonly domicilePlanet: null | string;
  readonly element: null | string;
  readonly exaltationPlanet: null | string;
  readonly fallPlanet: null | string;
  readonly modality: null | string;
  readonly polarity: null | string;
}

/** A modality, as seeded. */
export interface ModalitySeed extends SubjectSeed {
  readonly chemical: string;
}

/** A weekday, as seeded; the planet is named. */
export interface WeekdaySeed extends SubjectSeed {
  readonly planet: string;
}
