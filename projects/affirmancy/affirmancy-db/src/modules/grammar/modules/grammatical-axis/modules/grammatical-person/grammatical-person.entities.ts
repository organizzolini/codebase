import { Entity, Unique } from "typeorm";

import { GrammaticalAxis } from "../../grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical person axis. */
@Entity({
  comment: "A grammatical person: who the subject is",
  name: "grammatical_persons",
})
@Unique("grammatical_persons_natural_key", ["slug"])
export class GrammaticalPerson extends GrammaticalAxis {}
