import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { GrammaticalExample } from "../../../grammatical-axis/grammatical-example.entity";

import type { GrammaticalVoice } from "./grammatical-voice.entity";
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
