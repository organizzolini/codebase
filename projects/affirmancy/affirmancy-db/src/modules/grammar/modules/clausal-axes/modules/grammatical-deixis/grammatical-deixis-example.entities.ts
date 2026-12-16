import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../../../grammatical-axis/grammatical-example.entities";

import type { GrammaticalDeixis } from "./grammatical-deixis.entities";
import type { Relation } from "typeorm";

/** One usage example of a grammatical deixis. */
@Entity({
  comment: "A usage example of a grammatical deixis",
  name: "grammatical_deixis_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalDeixisExample extends GrammaticalExample {
  @JoinColumn({ name: "deixis_id" })
  @ManyToOne("GrammaticalDeixis", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalDeixis>;
}
