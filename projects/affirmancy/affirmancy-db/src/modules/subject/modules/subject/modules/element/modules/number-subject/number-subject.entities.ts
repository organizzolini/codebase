import { Entity, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/** The number subjects (one to thirty-two). Named for its subject, not the global `Number`. */
@Entity({ comment: "A number subject", name: "numbers" })
@Unique("numbers_natural_key", ["slug"])
export class NumberSubject extends Subject {
  static readonly subjectType = "number";
}
