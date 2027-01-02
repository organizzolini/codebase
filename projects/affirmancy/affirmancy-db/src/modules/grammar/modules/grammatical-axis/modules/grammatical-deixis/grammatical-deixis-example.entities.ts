import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { GrammaticalExample } from "../../grammatical-example.entities";

import type { GrammaticalDeixis } from "./grammatical-deixis.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** One usage example of a grammatical deixis. */
@Entity({
  comment: "A usage example of a grammatical deixis",
  name: "grammatical_deixis_examples",
})
@Unique("grammatical_deixis_examples_natural_key", ["parent", "rank"])
export class GrammaticalDeixisExample extends GrammaticalExample {
  @JoinColumn({ name: "deixis_id" })
  @ManyToOne("GrammaticalDeixis", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalDeixis>;
}
