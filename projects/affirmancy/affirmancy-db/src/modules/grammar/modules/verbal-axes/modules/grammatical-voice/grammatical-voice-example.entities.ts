import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../../../grammatical-axis/grammatical-example.entities";

import type { GrammaticalVoice } from "./grammatical-voice.entities";
import type { Relation } from "typeorm";

/** One usage example of a grammatical voice. */
@Entity({
  comment: "A usage example of a grammatical voice",
  name: "grammatical_voice_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalVoiceExample extends GrammaticalExample {
  @JoinColumn({ name: "voice_id" })
  @ManyToOne("GrammaticalVoice", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalVoice>;
}
