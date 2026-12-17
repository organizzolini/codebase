import { Entity } from "typeorm";

import { GrammaticalAxis } from "../../../grammatical-axis/grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical person axis. */
@Entity({
  comment: "A grammatical person: who the subject is",
  name: "grammatical_persons",
})
export class GrammaticalPerson extends GrammaticalAxis {}
