import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../../../grammatical-axis/grammatical-example.entities";

import type { GrammaticalNumber } from "./grammatical-number.entities";
import type { Relation } from "typeorm";

/** One usage example of a grammatical number. */
@Entity({
  comment: "A usage example of a grammatical number",
  name: "grammatical_number_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalNumberExample extends GrammaticalExample {
  @JoinColumn({ name: "number_id" })
  @ManyToOne("GrammaticalNumber", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalNumber>;
}
