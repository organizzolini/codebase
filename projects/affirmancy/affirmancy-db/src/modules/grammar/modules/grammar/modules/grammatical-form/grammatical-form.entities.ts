import { Entity } from "typeorm";

import { GrammaticalAxis } from "../../../grammatical-axis/grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical form axis. */
@Entity({
  comment: "A grammatical form: the verb form the sentence is built on",
  name: "grammatical_forms",
})
export class GrammaticalForm extends GrammaticalAxis {}
