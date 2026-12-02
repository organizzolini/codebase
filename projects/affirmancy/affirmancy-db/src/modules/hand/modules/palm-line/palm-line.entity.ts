import { Entity } from "typeorm";

import { SubjectDetail } from "../../../subject/modules/subject-detail/subject-detail.entity";

/** The palm line subjects (Life Line, Love Line); the row adds no column. */
@Entity({
  comment: "The typed row of a palm line subject",
  name: "palm_lines",
})
export class PalmLine extends SubjectDetail {}
