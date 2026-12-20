import { Entity } from "typeorm";

import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/** The metal subjects; a classical planet links to its metal. */
@Entity({ comment: "A metal subject", name: "metals" })
export class Metal extends Subject {
  static readonly subjectType = "metal";
}
