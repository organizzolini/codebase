// 🏷️ Types

import type { SubjectDetail } from "../subject/subject-detail.entity";
import type { Subject } from "../subject/subject.entity";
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

/** A sign, as seeded; each link is the name of the row it points to, or null. */
export interface AstrologySignSeed extends SubjectSeed {
  readonly detrimentPlanet: null | string;
  readonly domicilePlanet: null | string;
  readonly exaltationPlanet: null | string;
  readonly fallPlanet: null | string;
  readonly modality: null | string;
  readonly polarity: null | string;
}

/** One typed row to seed for a subject; `values` states every link and column the entity adds. */
export interface DetailSeed<Detail extends SubjectDetail> {
  readonly entity: new () => Detail;
  readonly subject: Subject;
  readonly values?: Partial<Detail>;
}

/** A modality, as seeded. */
export interface ModalitySeed extends SubjectSeed {
  readonly chemical: string;
}

/** A category whose typed row adds no column: its subjects, and the entity holding them. */
export interface PlainCategory<Detail extends SubjectDetail> {
  readonly entity: new () => Detail;
  readonly seeds: readonly SubjectSeed[];
  readonly slug: string;
}

/** A weekday, as seeded; the planet is named. */
export interface WeekdaySeed extends SubjectSeed {
  readonly planet: string;
}
