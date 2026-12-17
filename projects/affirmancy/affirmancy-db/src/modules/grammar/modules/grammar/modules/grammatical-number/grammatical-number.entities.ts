import { Entity } from "typeorm";

import { GrammaticalAxis } from "../../../grammatical-axis/grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical number axis. */
@Entity({
  comment: "A grammatical number: how many the subject is",
  name: "grammatical_numbers",
})
export class GrammaticalNumber extends GrammaticalAxis {}
