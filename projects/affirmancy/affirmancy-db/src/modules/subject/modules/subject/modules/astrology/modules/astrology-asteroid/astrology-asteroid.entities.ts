import { Entity } from "typeorm";

import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/** The asteroid subjects. */
@Entity({
  comment: "An astrology asteroid subject",
  name: "astrology_asteroids",
})
export class AstrologyAsteroid extends Subject {
  static readonly subjectType = "astrology-asteroid";
}
