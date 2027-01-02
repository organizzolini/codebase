import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { GrammaticalExample } from "../../../../grammatical-example.entities";

import type { GrammaticalMood } from "./grammatical-mood.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** One usage example of a grammatical mood. */
@Entity({
  comment: "A usage example of a grammatical mood",
  name: "grammatical_mood_examples",
})
@Unique("grammatical_mood_examples_natural_key", ["parent", "rank"])
export class GrammaticalMoodExample extends GrammaticalExample {
  @JoinColumn({ name: "mood_id" })
  @ManyToOne("GrammaticalMood", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalMood>;
}
