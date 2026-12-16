import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../../../grammatical-axis/grammatical-example.entities";

import type { GrammaticalForm } from "./grammatical-form.entities";
import type { Relation } from "typeorm";

/** One usage example of a grammatical form. */
@Entity({
  comment: "A usage example of a grammatical form",
  name: "grammatical_form_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalFormExample extends GrammaticalExample {
  @JoinColumn({ name: "form_id" })
  @ManyToOne("GrammaticalForm", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalForm>;
}
