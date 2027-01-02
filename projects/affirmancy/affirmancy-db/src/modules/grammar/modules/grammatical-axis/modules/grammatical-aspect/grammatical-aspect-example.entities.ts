import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { GrammaticalExample } from "../../grammatical-example.entities";

import type { GrammaticalAspect } from "./grammatical-aspect.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** One usage example of a grammatical aspect. */
@Entity({
  comment: "A usage example of a grammatical aspect",
  name: "grammatical_aspect_examples",
})
@Unique("grammatical_aspect_examples_natural_key", ["parent", "rank"])
export class GrammaticalAspectExample extends GrammaticalExample {
  @JoinColumn({ name: "aspect_id" })
  @ManyToOne("GrammaticalAspect", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalAspect>;
}
