import { Column, Entity, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

// 🧬 Entities

/**
 * One word of a frequency corpus and how often it occurs there.
 *
 * The natural key is the language and word as the corpus spells it, so reloading a corpus updates counts in place. The corpus is derived data a user supplies, never committed.
 */
@Entity({
  comment: "One word of a frequency corpus with its occurrence count",
  name: "corpus_frequencies",
})
@Unique("corpus_frequencies_language_word", ["language", "word"])
export class CorpusFrequency extends PostgresqlUpdatableEntity {
  @Column("text", {
    comment: "The language code of the corpus, such as en",
    default: "en",
  })
  language!: string;

  @Column("bigint", {
    comment: "How many times the corpus counts the word",
    transformer: {
      from: Number,
      to: (value: number): number => value,
    },
  })
  occurrences!: number;

  @Column("text", { comment: "The word as the corpus spells it" })
  word!: string;
}
