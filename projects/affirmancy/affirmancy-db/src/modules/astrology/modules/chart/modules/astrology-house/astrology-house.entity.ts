import { Entity } from "typeorm";

import { Subject } from "../../../../../subject/modules/subject/subject.entity";

/** The house subjects. */
@Entity({
  comment: "An astrology house subject",
  name: "astrology_houses",
})
export class AstrologyHouse extends Subject {
  static readonly subjectType = "astrology-house";
}
