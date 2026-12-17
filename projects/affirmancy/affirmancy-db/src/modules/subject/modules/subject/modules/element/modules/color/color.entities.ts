import { Entity } from "typeorm";

import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/** The color subjects. */
@Entity({ comment: "A color subject", name: "colors" })
export class Color extends Subject {
  static readonly subjectType = "color";
}
