import { Entity } from "typeorm";

import { GrammaticalAxis } from "../../../grammatical-axis/grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical polarity axis. */
@Entity({
  comment: "A grammatical polarity: whether the statement affirms or negates",
  name: "grammatical_polarities",
})
export class GrammaticalPolarity extends GrammaticalAxis {}
