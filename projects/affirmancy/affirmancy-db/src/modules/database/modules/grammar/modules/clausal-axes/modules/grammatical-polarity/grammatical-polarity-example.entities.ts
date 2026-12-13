import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../../../grammatical-axis/grammatical-example.entities";

import type { GrammaticalPolarity } from "./grammatical-polarity.entities";
import type { Relation } from "typeorm";

/** One usage example of a grammatical polarity. */
@Entity({
  comment: "A usage example of a grammatical polarity",
  name: "grammatical_polarity_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalPolarityExample extends GrammaticalExample {
  @JoinColumn({ name: "polarity_id" })
  @ManyToOne("GrammaticalPolarity", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalPolarity>;
}
