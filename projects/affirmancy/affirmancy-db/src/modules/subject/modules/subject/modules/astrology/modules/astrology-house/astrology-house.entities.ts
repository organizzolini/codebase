import { Entity, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/** The house subjects. */
@Entity({
  comment: "An astrology house subject",
  name: "astrology_houses",
})
@Unique("astrology_houses_natural_key", ["slug"])
export class AstrologyHouse extends Subject {
  static readonly subjectType = "astrology-house";
}
