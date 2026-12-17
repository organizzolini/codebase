import { Entity } from "typeorm";

import { Subject } from "../../../../../subject/modules/subject/subject.entities";

// 🧬 Entities

/** The palm line subjects (Life Line, Heart Line); the row adds no column. */
@Entity({
  comment: "A palm line subject",
  name: "palm_lines",
})
export class PalmLine extends Subject {
  static readonly subjectType = "palm-line";
}
