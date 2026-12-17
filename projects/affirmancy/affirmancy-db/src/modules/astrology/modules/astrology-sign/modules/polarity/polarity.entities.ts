import { Entity } from "typeorm";

import { Subject } from "../../../../../subject/modules/subject/subject.entities";

// 🧬 Entities

/** The polarity subjects, Positive and Negative. */
@Entity({ comment: "A polarity subject", name: "polarities" })
export class Polarity extends Subject {
  static readonly subjectType = "polarity";
}
