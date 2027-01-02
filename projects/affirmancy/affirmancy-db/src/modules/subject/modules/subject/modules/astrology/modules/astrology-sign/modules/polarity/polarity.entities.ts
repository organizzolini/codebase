import { Entity, Unique } from "typeorm";

import { Subject } from "../../../../../../subject.entities";

// 🧬 Entities

/** The polarity subjects, Positive and Negative. */
@Entity({ comment: "A polarity subject", name: "polarities" })
@Unique("polarities_natural_key", ["slug"])
export class Polarity extends Subject {
  static readonly subjectType = "polarity";
}
