import { Entity, Unique } from "typeorm";

import { Subject } from "../../../../../../subject.entities";

// 🧬 Entities

/** The palm line subjects (Life Line, Heart Line); the row adds no column. */
@Entity({
  comment: "A palm line subject",
  name: "palm_lines",
})
@Unique("palm_lines_natural_key", ["slug"])
export class PalmLine extends Subject {
  static readonly subjectType = "palm-line";
}
