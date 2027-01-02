import { Entity, Unique } from "typeorm";

import { GrammaticalAxis } from "../../grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical tense axis. */
@Entity({
  comment: "A grammatical tense: the time an action or state is placed at",
  name: "grammatical_tenses",
})
@Unique("grammatical_tenses_natural_key", ["slug"])
export class GrammaticalTense extends GrammaticalAxis {}
