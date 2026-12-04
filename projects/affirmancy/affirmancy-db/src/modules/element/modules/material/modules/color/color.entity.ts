import { Entity } from "typeorm";

import { Subject } from "../../../../../subject/modules/subject/subject.entity";

/** The color subjects. */
@Entity({ comment: "A color subject", name: "colors" })
export class Color extends Subject {
  static readonly subjectType = "color";
}
