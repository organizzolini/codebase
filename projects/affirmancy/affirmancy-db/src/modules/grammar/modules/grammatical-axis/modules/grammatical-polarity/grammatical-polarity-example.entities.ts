import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { GrammaticalExample } from "../../grammatical-example.entities";

import type { GrammaticalPolarity } from "./grammatical-polarity.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** One usage example of a grammatical polarity. */
@Entity({
  comment: "A usage example of a grammatical polarity",
  name: "grammatical_polarity_examples",
})
@Unique("grammatical_polarity_examples_natural_key", ["parent", "rank"])
export class GrammaticalPolarityExample extends GrammaticalExample {
  @JoinColumn({ name: "polarity_id" })
  @ManyToOne("GrammaticalPolarity", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalPolarity>;
}
