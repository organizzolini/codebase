import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { GrammaticalExample } from "../../grammatical-example.entities";

import type { GrammaticalVoice } from "./grammatical-voice.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** One usage example of a grammatical voice. */
@Entity({
  comment: "A usage example of a grammatical voice",
  name: "grammatical_voice_examples",
})
@Unique("grammatical_voice_examples_natural_key", ["parent", "rank"])
export class GrammaticalVoiceExample extends GrammaticalExample {
  @JoinColumn({ name: "voice_id" })
  @ManyToOne("GrammaticalVoice", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalVoice>;
}
