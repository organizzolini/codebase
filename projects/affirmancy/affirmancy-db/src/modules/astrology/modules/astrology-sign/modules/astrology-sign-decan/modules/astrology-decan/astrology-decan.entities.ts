import { Entity } from "typeorm";

import { Subject } from "../../../../../../../subject/modules/subject/subject.entities";

// 🧬 Entities

/** The three astrology decans: a first, second or third ten degrees of any sign. */
@Entity({
  comment:
    "An astrology decan subject: the first, second or third ten degrees of a sign",
  name: "astrology_decans",
})
export class AstrologyDecan extends Subject {
  static readonly subjectType = "astrology-decan";
}
