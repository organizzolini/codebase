import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { pronunciationSources } from "./word.constants";
import { Word } from "./word.entities";

import type { PronunciationSource } from "./word.types";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One transcription of how a word is said, with where it came from.
 *
 * The natural key is the word, source, accent and transcription, so one source may give a word several.
 */
@Entity({
  comment: "One IPA transcription of a word, from the source or a backfill",
  name: "pronunciations",
})
@Unique("pronunciations_natural_key", ["word", "source", "accent", "ipa"])
export class Pronunciation extends PostgresqlUpdatableEntity {
  @Column("text", {
    comment:
      "The accent the transcription is for, empty when the source names none",
    default: "",
  })
  accent!: string;

  @Column("text", { comment: "The IPA transcription, as the source writes it" })
  ipa!: string;

  @Column({
    comment:
      "Whether it came from the lexicon or a pronunciation-dictionary backfill",
    enum: pronunciationSources,
    enumName: "pronunciation_source",
    type: "enum",
  })
  source!: PronunciationSource;

  @JoinColumn({ name: "word_id" })
  @ManyToOne(() => Word, (word) => word.pronunciations, {
    nullable: false,
    onDelete: "CASCADE",
  })
  word?: Relation<Word>;

  @Column("uuid", { comment: "The word this pronunciation belongs to" })
  wordId!: string;
}
