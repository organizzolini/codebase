import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Word } from "../word/word.entities";

import { Morpheme } from "./morpheme.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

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
    comment: "One-based ordinal of the split among the word's splits",
  })
  split!: number;

  @JoinColumn({ name: "word_id" })
  @ManyToOne(() => Word, { nullable: false, onDelete: "CASCADE" })
  word?: Relation<Word>;

  @Column("uuid", { comment: "The word that is split" })
  wordId!: string;
}
