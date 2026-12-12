import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Word } from "../lexicon/lexicon.entities";

import type { Relation } from "typeorm";

/** The kind of position an affix occupies in a word. */
export const affixKind = {
  prefix: "prefix",
  suffix: "suffix",
} as const;

/** Union of affix kind values. */
export type AffixKind = (typeof affixKind)[keyof typeof affixKind];

/** The affix kinds, as the enum column lists them. */
export const affixKinds = Object.values(affixKind) as AffixKind[];

/**
 * One beginning or ending that words share: a form in a language, of one kind.
 *
 * The natural key is the language, form and kind, so the same form as a prefix and as a suffix are two affixes.
 */
@Entity({
  comment: "An affix: a prefix or suffix form that words in a language share",
  name: "affixes",
})
@Unique("affixes_natural_key", ["language", "form", "kind"])
export class Affix extends PostgresqlUpdatableEntity {
  @Column("boolean", {
    comment: "Whether Wiktionary acknowledges the affix in a word's etymology",
    default: false,
  })
  attested!: boolean;

  @Column("text", { comment: "The spelling of the affix, without hyphens" })
  form!: string;

  @Column({
    comment: "Whether the affix begins or ends the words that bear it",
    enum: affixKinds,
    enumName: "affix_kind",
    type: "enum",
  })
  kind!: AffixKind;

  @Column("text", {
    comment: "The language code of the affix, such as en",
    default: "en",
  })
  language!: string;

  @Column("bigint", {
    comment: "How many distinct lemmas bear the affix, with a stem left",
    default: 0,
    transformer: {
      from: Number,
      to: (value: number): number => value,
    },
  })
  wordCount!: number;
}

/**
 * One word that bears an affix, with the stem left once the affix is taken off.
 *
 * The natural key is the word and the affix. The stem word is the word spelled as the stem, so an affix and a root can be composed into a candidate.
 */
@Entity({
  comment: "A word that bears an affix, with the stem left without it",
  name: "word_affixes",
})
@Index("word_affixes_id_affix", ["id", "affixId"], { unique: true })
@Unique("word_affixes_word_affix", ["wordId", "affixId"])
export class WordAffix extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "affix_id" })
  @ManyToOne(() => Affix, { nullable: false, onDelete: "CASCADE" })
  affix?: Relation<Affix>;

  @Column("uuid", { comment: "The affix the word bears" })
  @Index("word_affixes_affix_id")
  affixId!: string;

  @Column("text", { comment: "The word's spelling without the affix" })
  stem!: string;

  @JoinColumn({ name: "stem_word_id" })
  @ManyToOne(() => Word, { nullable: true, onDelete: "SET NULL" })
  stemWord?: Relation<Word>;

  @Column("uuid", {
    comment: "The word spelled as the stem, null if there is none",
    nullable: true,
  })
  @Index("word_affixes_stem_word_id")
  stemWordId?: null | string;

  @JoinColumn({ name: "word_id" })
  @ManyToOne(() => Word, { nullable: false, onDelete: "CASCADE" })
  word?: Relation<Word>;

  @Column("uuid", { comment: "The word that bears the affix" })
  wordId!: string;
}
