import { Entity, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/** The node subjects. */
@Entity({
  comment: "An astrology node subject",
  name: "astrology_nodes",
})
@Unique("astrology_nodes_natural_key", ["slug"])
export class AstrologyNode extends Subject {
  static readonly subjectType = "astrology-node";
}
