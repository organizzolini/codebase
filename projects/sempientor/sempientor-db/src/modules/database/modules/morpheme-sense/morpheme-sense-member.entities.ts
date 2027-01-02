import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { WordMorpheme } from "../morpheme/word-morpheme.entities";
import { Sense } from "../word/sense.entities";

import { MorphemeSense } from "./morpheme-sense.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * The induced sense of a morpheme that one word split on it realizes.
 *
 * The natural key is the word morpheme, so a rerun updates it in place.
 */
@Entity({
  comment: "The induced sense of a morpheme realized by one split word",
  name: "morpheme_sense_members",
})
@Unique("morpheme_sense_members_word_morpheme", ["wordMorphemeId"])
export class MorphemeSenseMember extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "sense_id" })
  @ManyToOne(() => MorphemeSense, { nullable: false, onDelete: "CASCADE" })
  sense?: Relation<MorphemeSense>;

  @Column("uuid", { comment: "The induced sense the word morpheme realizes" })
  @Index("morpheme_sense_members_sense_id")
  senseId!: string;

  @JoinColumn({ name: "word_morpheme_id" })
  @ManyToOne(() => WordMorpheme, { nullable: false, onDelete: "CASCADE" })
  wordMorpheme?: Relation<WordMorpheme>;

  @Column("uuid", { comment: "The word's morpheme split that realizes it" })
  wordMorphemeId!: string;

  @JoinColumn({ name: "word_sense_id" })
  @ManyToOne(() => Sense, { nullable: true, onDelete: "SET NULL" })
  wordSense?: Relation<Sense>;

  @Column("uuid", {
    comment: "The word sense that placed it here, null if unrecorded",
    nullable: true,
  })
  @Index("morpheme_sense_members_word_sense_id")
  wordSenseId?: null | string;
}
