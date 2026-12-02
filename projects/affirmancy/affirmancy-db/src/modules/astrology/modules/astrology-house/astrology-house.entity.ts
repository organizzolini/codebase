import { Entity } from "typeorm";

import { SubjectDetail } from "../../../subject/modules/subject-detail/subject-detail.entity";

/** The house subjects. */
@Entity({
  comment: "The typed row of an astrology house subject",
  name: "astrology_houses",
})
export class AstrologyHouse extends SubjectDetail {}
