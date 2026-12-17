import { Entity } from "typeorm";

import { GrammaticalAxis } from "../../../grammatical-axis/grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical deixis axis. */
@Entity({
  comment: "A grammatical deixis: the distance the statement points across",
  name: "grammatical_deixis",
})
export class GrammaticalDeixis extends GrammaticalAxis {}
