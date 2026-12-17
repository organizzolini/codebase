import { Entity } from "typeorm";

import { GrammaticalAxis } from "../../../grammatical-axis/grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical tense axis. */
@Entity({
  comment: "A grammatical tense: the time an action or state is placed at",
  name: "grammatical_tenses",
})
export class GrammaticalTense extends GrammaticalAxis {}
