import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { GrammaticalExample } from "../../grammatical-example.entities";

import type { GrammaticalTense } from "./grammatical-tense.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** One usage example of a grammatical tense. */
@Entity({
  comment: "A usage example of a grammatical tense",
  name: "grammatical_tense_examples",
})
@Unique("grammatical_tense_examples_natural_key", ["parent", "rank"])
export class GrammaticalTenseExample extends GrammaticalExample {
  @JoinColumn({ name: "tense_id" })
  @ManyToOne("GrammaticalTense", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalTense>;
}
