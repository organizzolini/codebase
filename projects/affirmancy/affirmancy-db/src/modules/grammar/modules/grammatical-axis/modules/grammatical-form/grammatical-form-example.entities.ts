import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { GrammaticalExample } from "../../grammatical-example.entities";

import type { GrammaticalForm } from "./grammatical-form.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** One usage example of a grammatical form. */
@Entity({
  comment: "A usage example of a grammatical form",
  name: "grammatical_form_examples",
})
@Unique("grammatical_form_examples_natural_key", ["parent", "rank"])
export class GrammaticalFormExample extends GrammaticalExample {
  @JoinColumn({ name: "form_id" })
  @ManyToOne("GrammaticalForm", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalForm>;
}
