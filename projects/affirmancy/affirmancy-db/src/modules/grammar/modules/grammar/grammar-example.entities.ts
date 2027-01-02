import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { GrammaticalExample } from "../grammatical-axis/grammatical-example.entities";

import type { Grammar } from "./grammar.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** One usage example of a grammar. */
@Entity({
  comment: "A usage example of a grammar",
  name: "grammar_examples",
})
@Unique("grammar_examples_natural_key", ["parent", "rank"])
export class GrammarExample extends GrammaticalExample {
  @JoinColumn({ name: "grammar_id" })
  @ManyToOne("Grammar", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<Grammar>;
}
