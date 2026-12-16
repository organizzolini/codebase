import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../../../grammatical-axis/grammatical-example.entities";

import type { GrammaticalAspect } from "./grammatical-aspect.entities";
import type { Relation } from "typeorm";

/** One usage example of a grammatical aspect. */
@Entity({
  comment: "A usage example of a grammatical aspect",
  name: "grammatical_aspect_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalAspectExample extends GrammaticalExample {
  @JoinColumn({ name: "aspect_id" })
  @ManyToOne("GrammaticalAspect", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalAspect>;
}
