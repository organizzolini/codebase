import { Entity } from "typeorm";

import { Subject } from "../../../subject/modules/subject/subject.entities";

// 🧬 Entities

/** The house subjects. */
@Entity({
  comment: "An astrology house subject",
  name: "astrology_houses",
})
export class AstrologyHouse extends Subject {
  static readonly subjectType = "astrology-house";
}
