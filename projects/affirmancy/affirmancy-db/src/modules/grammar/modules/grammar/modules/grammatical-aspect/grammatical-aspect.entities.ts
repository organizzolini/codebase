import { Entity } from "typeorm";

import { GrammaticalAxis } from "../../../grammatical-axis/grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical aspect axis. */
@Entity({
  comment: "A grammatical aspect: how an action unfolds over time",
  name: "grammatical_aspects",
})
export class GrammaticalAspect extends GrammaticalAxis {}
