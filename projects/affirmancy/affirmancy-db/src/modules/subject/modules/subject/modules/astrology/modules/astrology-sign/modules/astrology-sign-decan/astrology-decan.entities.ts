import { Entity, Unique } from "typeorm";

import { Subject } from "../../../../../../subject.entities";

// 🧬 Entities

/** The three astrology decans: a first, second or third ten degrees of any sign. */
@Entity({
  comment:
    "An astrology decan subject: the first, second or third ten degrees of a sign",
  name: "astrology_decans",
})
@Unique("astrology_decans_natural_key", ["slug"])
export class AstrologyDecan extends Subject {
  static readonly subjectType = "astrology-decan";
}
