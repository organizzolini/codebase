import { Entity, Unique } from "typeorm";

import { GrammaticalAxis } from "../../grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical polarity axis. */
@Entity({
  comment: "A grammatical polarity: whether the statement affirms or negates",
  name: "grammatical_polarities",
})
@Unique("grammatical_polarities_natural_key", ["slug"])
export class GrammaticalPolarity extends GrammaticalAxis {}
