import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../../../grammatical-axis/grammatical-example.entities";

import type { GrammaticalPerson } from "./grammatical-person.entities";
import type { Relation } from "typeorm";

/** One usage example of a grammatical person. */
@Entity({
  comment: "A usage example of a grammatical person",
  name: "grammatical_person_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalPersonExample extends GrammaticalExample {
  @JoinColumn({ name: "person_id" })
  @ManyToOne("GrammaticalPerson", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalPerson>;
}
