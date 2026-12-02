import { Entity } from "typeorm";

import { SubjectDetail } from "../subject/subject-detail.entity";

/** The planet subjects; the metal link arrives with the metals. */
@Entity({
  comment: "The typed row of an astrology planet subject",
  name: "astrology_planets",
})
export class AstrologyPlanet extends SubjectDetail {}
