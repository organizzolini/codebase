import { Column, Entity, OneToMany, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import type { Pronunciation } from "./pronunciation.entities";
import type { Sense } from "./sense.entities";

// 🧬 Entities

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
  @OneToMany("Pronunciation", "word", { cascade: true })
  pronunciations!: Pronunciation[];

  /** The entry's senses in dictionary order. */
  @OneToMany("Sense", "word", { cascade: true })
  senses!: Sense[];
}
