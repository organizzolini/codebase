import { Entity, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/** The asteroid subjects. */
@Entity({
  comment: "An astrology asteroid subject",
  name: "astrology_asteroids",
})
@Unique("astrology_asteroids_natural_key", ["slug"])
export class AstrologyAsteroid extends Subject {
  static readonly subjectType = "astrology-asteroid";
}
