// 🏷️ Types

import type { SubjectSeed } from "../subject/subject.types";

/** An aspect, as seeded; the angle and the fraction describe the same arc of the circle. */
export interface AstrologyAspectSeed extends SubjectSeed {
  /** The angle between the two points, in degrees. */
  readonly angle: number;
  /** The name of the aspect class, `Major` or `Minor`. */
  readonly aspectClass: string;
  readonly fractionDenominator: number;
  readonly fractionNumerator: number;
}

/** A planet, as seeded; the metal is named, or null for the planets with none. */
export interface AstrologyPlanetSeed extends SubjectSeed {
  readonly metal: null | string;
}

/** A sign, as seeded; each link is the name of the row it points to, or null. */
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
