import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { GrammaticalExample } from "../../grammatical-example.entities";

import type { GrammaticalNumber } from "./grammatical-number.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** One usage example of a grammatical number. */
@Entity({
  comment: "A usage example of a grammatical number",
  name: "grammatical_number_examples",
})
@Unique("grammatical_number_examples_natural_key", ["parent", "rank"])
export class GrammaticalNumberExample extends GrammaticalExample {
  @JoinColumn({ name: "number_id" })
  @ManyToOne("GrammaticalNumber", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalNumber>;
}
