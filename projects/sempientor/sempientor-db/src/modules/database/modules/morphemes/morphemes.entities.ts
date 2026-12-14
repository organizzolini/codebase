import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Word } from "../lexicon/lexicon.entities";

import type { Relation } from "typeorm";

/** The kind of position a morpheme occupies in a word. */
export const morphemeKind = {
  circumfix: "circumfix",
  infix: "infix",
  interfix: "interfix",
  prefix: "prefix",
  root: "root",
  suffix: "suffix",
} as const;

/** Union of morpheme kind values. */
export type MorphemeKind = (typeof morphemeKind)[keyof typeof morphemeKind];

/** The morpheme kinds, as the enum column lists them. */
export const morphemeKinds = Object.values(morphemeKind) as MorphemeKind[];

/** Transformer that reads a bigint column back as a number. */
const COUNT_TRANSFORMER = {
  from: Number,
  to: (value: number): number => value,
};

/**
 * One piece of words: a form in a language, of one kind of position.
 *
 * The natural key is the language, kind and form. Prefixes and suffixes are morphemes like any other kind.
 */
@Entity({
  comment: "A morpheme: a form in a language, of one kind of position",
  name: "morphemes",
})
@Unique("morphemes_natural_key", ["language", "kind", "form"])
export class Morpheme extends PostgresqlUpdatableEntity {
  @Column("text", { comment: "The spelling of the morpheme, without hyphens" })
  form!: string;

  @Column("boolean", {
    comment: "Whether Wiktionary has an entry or etymology part naming it",
    default: false,
  })
  inWiktionary!: boolean;

  @Column({
    comment: "The kind of position the morpheme occupies in a word",
    enum: morphemeKinds,
    enumName: "morpheme_kind",
    type: "enum",
  })
  kind!: MorphemeKind;

  @Column("text", {
    comment: "The language code of the morpheme, such as en",
    default: "en",
  })
  language!: string;

  @JoinColumn({ name: "word_id" })
  @ManyToOne(() => Word, { nullable: true, onDelete: "SET NULL" })
  word?: Relation<Word>;

  @Column("bigint", {
    comment: "How many distinct words split on the morpheme",
    default: 0,
    transformer: COUNT_TRANSFORMER,
  })
  wordCount!: number;

  @Column("uuid", {
    comment: "The word spelled as the morpheme, null if it is not a word",
    nullable: true,
  })
  @Index("morphemes_word_id")
  wordId?: null | string;
}

/**
 * How many words split on a morpheme, per part of speech of the word.
 *
 * The natural key is the morpheme and part of speech.
 */
@Entity({
  comment: "How many words split on a morpheme, per part of speech",
  name: "morpheme_speech_parts",
})
@Unique("morpheme_speech_parts_morpheme_part", ["morphemeId", "partOfSpeech"])
export class MorphemePartOfSpeech extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "morpheme_id" })
  @ManyToOne(() => Morpheme, { nullable: false, onDelete: "CASCADE" })
  morpheme?: Relation<Morpheme>;

  @Column("uuid", { comment: "The morpheme the words split on" })
  morphemeId!: string;

  @Column("text", { comment: "The part of speech of the words counted" })
  partOfSpeech!: string;

  @Column("bigint", {
    comment: "How many distinct words of the part of speech split on it",
    default: 0,
    transformer: COUNT_TRANSFORMER,
  })
  wordCount!: number;
}

/**
 * One morpheme of one split of a word, at its place in word order.
 *
 * The natural key is the word, split and position. A split found by discovery and listed by Wiktionary is one split with `in_wiktionary` true.
 */
@Entity({
  comment: "One morpheme of one split of a word, in word order",
  name: "word_morphemes",
})
@Unique("word_morphemes_word_split_position", ["wordId", "split", "position"])
export class WordMorpheme extends PostgresqlUpdatableEntity {
  @Column("boolean", {
    comment: "Whether Wiktionary's etymology lists this split",
    default: false,
  })
  inWiktionary!: boolean;

  @JoinColumn({ name: "morpheme_id" })
  @ManyToOne(() => Morpheme, { nullable: false, onDelete: "CASCADE" })
  morpheme?: Relation<Morpheme>;

  @Column("uuid", { comment: "The morpheme at this place in the split" })
  @Index("word_morphemes_morpheme_id")
  morphemeId!: string;

  @Column("smallint", {
    comment: "Zero-based place of the morpheme in word order",
  })
  position!: number;

  @Column("smallint", {
    comment: "Zero-based ordinal of the split among the word's splits",
  })
  split!: number;

  @JoinColumn({ name: "word_id" })
  @ManyToOne(() => Word, { nullable: false, onDelete: "CASCADE" })
  word?: Relation<Word>;

  @Column("uuid", { comment: "The word that is split" })
  wordId!: string;
}
