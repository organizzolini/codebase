import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../../../grammatical-axis/grammatical-example.entity";

import type { GrammaticalMood } from "./grammatical-mood.entity";
import type { Relation } from "typeorm";

/** One usage example of a grammatical mood. */
@Entity({
  comment: "A usage example of a grammatical mood",
  name: "grammatical_mood_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalMoodExample extends GrammaticalExample {
  @JoinColumn({ name: "mood_id" })
  @ManyToOne("GrammaticalMood", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalMood>;
}
