import { Entity, Unique } from "typeorm";

import { GrammaticalAxis } from "../../grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical form axis. */
@Entity({
  comment: "A grammatical form: the verb form the sentence is built on",
  name: "grammatical_forms",
})
@Unique("grammatical_forms_natural_key", ["slug"])
export class GrammaticalForm extends GrammaticalAxis {}
