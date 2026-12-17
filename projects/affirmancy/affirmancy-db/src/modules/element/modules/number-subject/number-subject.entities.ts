import { Entity } from "typeorm";

import { Subject } from "../../../subject/modules/subject/subject.entities";

// 🧬 Entities

/** The number subjects (one to thirty-two). Named for its subject, not the global `Number`. */
@Entity({ comment: "A number subject", name: "numbers" })
export class NumberSubject extends Subject {
  static readonly subjectType = "number";
}
