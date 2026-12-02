import { Entity } from "typeorm";

import { SubjectDetail } from "../../../subject/modules/subject-detail/subject-detail.entity";

/** The asteroid subjects. */
@Entity({
  comment: "The typed row of an astrology asteroid subject",
  name: "astrology_asteroids",
})
export class AstrologyAsteroid extends SubjectDetail {}
