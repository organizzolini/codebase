import { Entity } from "typeorm";

import { Subject } from "../../../subject/modules/subject/subject.entity";

/** The three decans: a first, second or third ten degrees of any sign. */
@Entity({
  comment: "A decan subject: the first, second or third ten degrees of a sign",
  name: "decans",
})
export class Decan extends Subject {
  static readonly subjectType = "decan";
}
