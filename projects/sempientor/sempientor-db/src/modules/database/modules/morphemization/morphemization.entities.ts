import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Affix } from "../affixes/affixes.entities";
import { Word } from "../lexicon/lexicon.entities";

import type { Relation } from "typeorm";

// Prefix and suffix are legacy: affixes hold prefixes and suffixes, so no
// morpheme is written with either. The enum keeps them, as dropping a value costs a rewrite.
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

/** Whether the source decomposed a word. */
export const morphemizationStatus = {
  decomposed: "decomposed",
  unmorphemized: "unmorphemized",
} as const;

/** Union of morphemization status values. */
export type MorphemizationStatus =
  (typeof morphemizationStatus)[keyof typeof morphemizationStatus];

/** The morphemization statuses, as the enum column lists them. */
export const morphemizationStatuses = Object.values(
  morphemizationStatus,
) as MorphemizationStatus[];

/**
 * One atomic piece of words: a form in a language, of one kind of position.
 *
 * The natural key is the language, form and kind. The prefix and suffix kinds are legacy: affixes hold prefixes and suffixes, so no morpheme is written with either.
 */
@Entity({
  comment: "A morpheme: a form in a language, of one kind of position",
  name: "morphemes",
})
@Unique("morphemes_natural_key", ["language", "form", "kind"])
export class Morpheme extends PostgresqlUpdatableEntity {
  @Column("text", { comment: "The spelling of the morpheme, without hyphens" })
  form!: string;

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
}

/**
 * One reading of how a word decomposes, or the record that the source does not decompose it.
 *
 * The natural key is the word and the alternative ordinal, so a rerun updates a reading in place.
 */
@Entity({
  comment:
    "One decomposition of a word into morphemes, or a record it has none",
  name: "morphemizations",
})
@Unique("morphemizations_word_alternative", ["word", "alternative"])
export class Morphemization extends PostgresqlUpdatableEntity {
  @Column("smallint", {
    comment: "Zero-based place of the reading among the word's alternatives",
    default: 0,
  })
  alternative!: number;

  /** The reading's morphemes in word order, none when unmorphemized. */
  @OneToMany(() => MorphemizationPart, (part) => part.morphemization, {
    cascade: true,
  })
  parts!: MorphemizationPart[];

  @Column({
    comment: "Whether the source decomposed the word or left it unmorphemized",
    enum: morphemizationStatuses,
    enumName: "morphemization_status",
    type: "enum",
  })
  status!: MorphemizationStatus;

  @JoinColumn({ name: "word_id" })
  @ManyToOne(() => Word, { nullable: false, onDelete: "CASCADE" })
  word?: Relation<Word>;

  @Column("uuid", { comment: "The word this morphemization decomposes" })
  wordId!: string;
}

/**
 * One root or affix of a morphemization, at its place in word order.
 *
 * The piece is a root morpheme or an affix, never both. The natural key is the morphemization and position.
 */
@Check(
  "morphemization_parts_root_or_affix",
  '("root_id" IS NULL) <> ("affix_id" IS NULL)',
)
@Entity({
  comment: "One root or affix of a morphemization, at its place in word order",
  name: "morphemization_parts",
})
@Unique("morphemization_parts_morphemization_position", [
  "morphemization",
  "position",
])
export class MorphemizationPart extends PostgresqlUpdatableEntity {
  @JoinColumn({
    foreignKeyConstraintName: "morphemization_parts_affix",
    name: "affix_id",
  })
  @ManyToOne(() => Affix, { nullable: true, onDelete: "RESTRICT" })
  affix?: Relation<Affix>;

  @Column("uuid", {
    comment: "A prefix or suffix, null for another morpheme",
    nullable: true,
  })
  @Index("morphemization_parts_affix_id")
  affixId?: null | string;

  @JoinColumn({ name: "morphemization_id" })
  @ManyToOne(() => Morphemization, (morphemization) => morphemization.parts, {
    nullable: false,
    onDelete: "CASCADE",
  })
  morphemization?: Relation<Morphemization>;

  @Column("uuid", { comment: "The morphemization this morpheme belongs to" })
  morphemizationId!: string;

  @Column("smallint", {
    comment: "Zero-based place of the morpheme in word order",
  })
  position!: number;

  @JoinColumn({
    foreignKeyConstraintName: "morphemization_parts_root",
    name: "root_id",
  })
  @ManyToOne(() => Morpheme, { nullable: true, onDelete: "RESTRICT" })
  root?: Relation<Morpheme>;

  @Column("uuid", {
    comment: "A root, circumfix, infix or interfix, null for an affix",
    nullable: true,
  })
  @Index("morphemization_parts_root_id")
  rootId?: null | string;
}
