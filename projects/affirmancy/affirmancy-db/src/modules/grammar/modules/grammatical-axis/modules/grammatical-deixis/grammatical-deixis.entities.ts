import { Entity, Unique } from "typeorm";

import { GrammaticalAxis } from "../../grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical deixis axis. */
@Entity({
  comment: "A grammatical deixis: the distance the statement points across",
  name: "grammatical_deixis",
})
@Unique("grammatical_deixis_natural_key", ["slug"])
export class GrammaticalDeixis extends GrammaticalAxis {}
