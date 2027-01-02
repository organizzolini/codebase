import { Entity, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/** The metal subjects; a classical planet links to its metal. */
@Entity({ comment: "A metal subject", name: "metals" })
@Unique("metals_natural_key", ["slug"])
export class Metal extends Subject {
  static readonly subjectType = "metal";
}
