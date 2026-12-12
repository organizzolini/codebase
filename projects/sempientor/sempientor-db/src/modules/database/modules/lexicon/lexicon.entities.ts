import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import type { Relation } from "typeorm";

/** How far one lexicon stream has been ingested, so a rerun resumes after its last committed batch. */
@Entity({
  comment: "How many lines of one lexicon stream the committed batches covered",
  name: "ingestion_checkpoints",
})
@Unique("ingestion_checkpoints_source", ["source"])
export class IngestionCheckpoint extends PostgresqlUpdatableEntity {
  @Column("bigint", {
    comment: "How many lines of the stream the committed batches covered",
    default: 0,
    transformer: {
      from: Number,
      to: (value: number): number => value,
    },
  })
  committedLines!: number;

  @Column("text", {
    comment: "The identity of the lexicon stream the checkpoint belongs to",
  })
  source!: string;
}

/** Where a pronunciation came from. */
export const pronunciationSource = {
  lexicon: "lexicon",
  pronunciationDictionary: "pronunciation-dictionary",
} as const;

/** Union of pronunciation source values. */
export type PronunciationSource =
  (typeof pronunciationSource)[keyof typeof pronunciationSource];

/** The pronunciation sources, as the enum column lists them. */
export const pronunciationSources = Object.values(
  pronunciationSource,
) as PronunciationSource[];

/** One transcription of how a word is said, with where it came from. */
@Entity({
  comment: "One IPA transcription of a word, from the source or a backfill",
  name: "pronunciations",
})
@Unique("pronunciations_word_source_accent_ipa", [
  "word",
  "source",
  "accent",
  "ipa",
])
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

/** One definition of a word, in the order the dictionary lists it. */
@Entity({
  comment: "One definition of an attested word, with its examples",
  name: "senses",
})
@Unique("senses_word_position", ["word", "position"])
export class Sense extends PostgresqlUpdatableEntity {
  @Column({
    comment:
      "The sense's embedding at full width, null until the sense is embedded",
    length: 4096,
    nullable: true,
    select: false,
    type: "halfvec",
  })
  embedding?: null | number[];

  @Column("smallint", {
    comment: "How many dimensions the embedding model returned, null if none",
    nullable: true,
  })
  embeddingDimensions?: null | number;

  @Column("text", {
    comment: "The model that embedded the sense, null until it is embedded",
    nullable: true,
  })
  embeddingModel?: null | string;

  @Column("text", {
    comment: "The implementation that embedded the sense, null if none",
    nullable: true,
  })
  embeddingVersion?: null | string;

  @Column("text", {
    array: true,
    comment: "Example sentences of the sense, empty when the source has none",
    default: () => "'{}'",
  })
  examples!: string[];

  @Column("text", { comment: "The definition text of the sense" })
  gloss!: string;

  @Column("smallint", {
    comment: "Zero-based place of the sense among its word's senses",
  })
  position!: number;

  @JoinColumn({ name: "word_id" })
  @ManyToOne(() => Word, (word) => word.senses, {
    nullable: false,
    onDelete: "CASCADE",
  })
  word?: Relation<Word>;

  @Column("uuid", { comment: "The word this sense belongs to" })
  wordId!: string;
}

/**
 * One attested dictionary entry: a spelling in a language with one part of speech under one etymology.
 *
 * The natural key is the language, lemma, part of speech and etymology number, so re-ingesting an entry updates it in place.
 */
@Entity({
  comment:
    "An attested dictionary entry: a lemma in a language with one part of speech and etymology",
  name: "words",
})
@Unique("words_natural_key", [
  "language",
  "lemma",
  "partOfSpeech",
  "etymologyNumber",
])
export class Word extends PostgresqlUpdatableEntity {
  @Column("text", {
    comment:
      "The etymology section of the entry, null when the source has none",
    nullable: true,
  })
  etymology?: null | string;

  @Column("smallint", {
    comment: "Which numbered etymology the entry sits under, 0 when unnumbered",
    default: 0,
  })
  etymologyNumber!: number;

  @Column("text", {
    array: true,
    comment: "The syllable breaks of the lemma, null when the source has none",
    nullable: true,
  })
  hyphenation?: null | string[];

  @Column("text", {
    comment: "The language code of the entry, such as en",
    default: "en",
  })
  language!: string;

  @Column("text", { comment: "The headword as the dictionary spells it" })
  lemma!: string;

  @Column("text", {
    comment: "The part of speech of the entry, such as noun or suffix",
  })
  partOfSpeech!: string;

  /** The entry's pronunciations, from the source and from the backfill. */
  @OneToMany(() => Pronunciation, (pronunciation) => pronunciation.word, {
    cascade: true,
  })
  pronunciations!: Pronunciation[];

  /** The entry's senses in dictionary order. */
  @OneToMany(() => Sense, (sense) => sense.word, { cascade: true })
  senses!: Sense[];
}
