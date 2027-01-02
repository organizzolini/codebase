import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { GrammaticalExample } from "../../grammatical-example.entities";

import type { GrammaticalPerson } from "./grammatical-person.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** One usage example of a grammatical person. */
@Entity({
  comment: "A usage example of a grammatical person",
  name: "grammatical_person_examples",
})
@Unique("grammatical_person_examples_natural_key", ["parent", "rank"])
export class GrammaticalPersonExample extends GrammaticalExample {
  @JoinColumn({ name: "person_id" })
  @ManyToOne("GrammaticalPerson", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalPerson>;
}
