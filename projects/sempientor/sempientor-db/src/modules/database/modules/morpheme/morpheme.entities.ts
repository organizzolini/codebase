import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Word } from "../word/word.entities";

import { COUNT_TRANSFORMER, morphemeKinds } from "./morpheme.constants";

import type { MorphemeKind } from "./morpheme.types";
import type { Relation } from "typeorm";

// 🧬 Entities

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
    comment: "How many splits name the morpheme",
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
