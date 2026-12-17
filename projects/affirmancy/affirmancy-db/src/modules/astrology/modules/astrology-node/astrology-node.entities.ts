import { Entity } from "typeorm";

import { Subject } from "../../../subject/modules/subject/subject.entities";

// 🧬 Entities

/** The node subjects. */
@Entity({
  comment: "An astrology node subject",
  name: "astrology_nodes",
})
export class AstrologyNode extends Subject {
  static readonly subjectType = "astrology-node";
}
