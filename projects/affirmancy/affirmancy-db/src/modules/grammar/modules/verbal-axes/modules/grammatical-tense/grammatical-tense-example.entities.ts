import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../../../grammatical-axis/grammatical-example.entities";

import type { GrammaticalTense } from "./grammatical-tense.entities";
import type { Relation } from "typeorm";

/** One usage example of a grammatical tense. */
@Entity({
  comment: "A usage example of a grammatical tense",
  name: "grammatical_tense_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalTenseExample extends GrammaticalExample {
  @JoinColumn({ name: "tense_id" })
  @ManyToOne("GrammaticalTense", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalTense>;
}
