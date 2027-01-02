import { Entity, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/** The color subjects. */
@Entity({ comment: "A color subject", name: "colors" })
@Unique("colors_natural_key", ["slug"])
export class Color extends Subject {
  static readonly subjectType = "color";
}
