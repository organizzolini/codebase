import { Entity, Unique } from "typeorm";

import { GrammaticalAxis } from "../../grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical aspect axis. */
@Entity({
  comment: "A grammatical aspect: how an action unfolds over time",
  name: "grammatical_aspects",
})
@Unique("grammatical_aspects_natural_key", ["slug"])
export class GrammaticalAspect extends GrammaticalAxis {}
