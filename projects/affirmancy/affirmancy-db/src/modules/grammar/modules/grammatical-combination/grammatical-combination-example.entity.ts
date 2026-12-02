import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../grammatical-axis/grammatical-example.entity";

import type { GrammaticalCombination } from "./grammatical-combination.entity";
import type { Relation } from "typeorm";

/** One usage example of a grammatical combination. */
@Entity({
  comment: "A usage example of a grammatical combination",
  name: "grammatical_combination_examples",
})
@Index(["parent", "position"], { unique: true })
export class GrammaticalCombinationExample extends GrammaticalExample {
  @JoinColumn({ name: "combination_id" })
  @ManyToOne("GrammaticalCombination", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalCombination>;
}
