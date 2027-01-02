import { Entity, Unique } from "typeorm";

import { GrammaticalAxis } from "../../grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical number axis. */
@Entity({
  comment: "A grammatical number: how many the subject is",
  name: "grammatical_numbers",
})
@Unique("grammatical_numbers_natural_key", ["slug"])
export class GrammaticalNumber extends GrammaticalAxis {}
