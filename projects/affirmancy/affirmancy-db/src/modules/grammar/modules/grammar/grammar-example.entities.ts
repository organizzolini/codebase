import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../grammatical-axis/grammatical-example.entities";

import type { Grammar } from "./grammar.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** One usage example of a grammar. */
@Entity({
  comment: "A usage example of a grammar",
  name: "grammar_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammarExample extends GrammaticalExample {
  @JoinColumn({ name: "grammar_id" })
  @ManyToOne("Grammar", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<Grammar>;
}
